"""Synthesize short Korean headwords in batches, using provider offsets to cut clips."""

import asyncio
from array import array
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
import wave

from aiohttp import ClientResponseError
from edge_tts import Communicate

SAMPLE_RATE = 24000
TICKS_PER_SECOND = 10_000_000
AAC_BITRATE = 48000
BATCH_SIZE = 32
SPEECH_START_PADDING = 0.07
SPEECH_END_PADDING = 0.14
HEADWORD = re.compile(r'[가-힣]+(?: [가-힣]+)*\Z')
FILE_KEY = re.compile(r'[0-9a-f]{16}\Z')


def canonical(text):
    return ''.join(re.findall(r'[가-힣]', text))


def afconvert(*args):
    subprocess.run(['afconvert', *map(str, args)], check=True, capture_output=True, timeout=30)


def match_boundaries(words, boundaries):
    """Punctuation can make the provider merge adjacent labels. Never guess a split."""
    expected = [canonical(word['text']) for word in words]
    matched = []
    skipped = []
    position = 0
    for boundary in boundaries:
        text = canonical(boundary['text'])
        if not text:
            continue
        start = position
        combined = ''
        while position < len(words) and len(combined) < len(text):
            combined += expected[position]
            position += 1
        if combined != text:
            return [], words
        if position == start + 1:
            matched.append((words[start], boundary))
        else:
            skipped.extend(words[start:position])
    return matched, skipped + words[position:]


def speech_frame_bounds(samples):
    """Find audible speech, keeping a lead-in and tail for short consonants."""
    frame = SAMPLE_RATE // 100
    peak = max((abs(sample) for sample in samples), default=0)
    if peak < 250:
        return None
    threshold = max(40, peak * 0.006)
    active = []
    for start in range(0, len(samples), frame):
        part = samples[start:start + frame]
        if math.sqrt(sum(sample * sample for sample in part) / len(part)) > threshold:
            active.append(start)
    if not active or active[-1] - active[0] < 8 * frame:
        return None
    return (max(0, active[0] - round(SPEECH_START_PADDING * SAMPLE_RATE)),
            min(len(samples), active[-1] + frame + round(SPEECH_END_PADDING * SAMPLE_RATE)))


def encode_batch(mp3, work, words, boundaries, output):
    wav_path = work / 'batch.wav'
    afconvert('-f', 'WAVE', '-d', f'LEI16@{SAMPLE_RATE}', mp3, wav_path)
    with wave.open(str(wav_path), 'rb') as wav:
        if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) != (SAMPLE_RATE, 1, 2):
            raise ValueError('Unexpected audio format')
        samples = array('h', wav.readframes(wav.getnframes()))
    if sys.byteorder != 'little':
        samples.byteswap()
    applicable, remaining = match_boundaries(words, boundaries)
    if len(words) == 1:
        # A standalone request contains exactly one word even if its boundary is absent.
        applicable = [(words[0], None)]
        remaining = []
    cuts = {}
    audible = [(entry['offset'], entry['offset'] + entry['duration']) for entry in boundaries]
    for word, boundary in applicable:
        if boundary is None:
            left, right = 0, len(samples)
        else:
            low = boundary['offset']
            high = low + boundary['duration']
            # Retain up to 60 ms ahead of the reported onset when the preceding boundary leaves room.
            prior_end = max((end for start, end in audible if start < low), default=0)
            later_start = min((start for start, _ in audible if start >= high), default=high)
            left = round(max(low - 600_000, prior_end) * SAMPLE_RATE / TICKS_PER_SECOND)
            right = round(min(high, later_start) * SAMPLE_RATE / TICKS_PER_SECOND)
        end = min(right, len(samples))
        bounds = speech_frame_bounds(samples[left:end]) if 0 <= left < end else None
        if not bounds:
            remaining.append(word)
            continue
        start, stop = bounds
        # Reject cuts that appear truncated at a boundary. The isolated retry has no adjacent word.
        if boundary is not None and stop == end - left:
            tail = samples[max(left, end - SAMPLE_RATE // 40):end]
            if tail and math.sqrt(sum(x * x for x in tail) / len(tail)) > 650:
                remaining.append(word)
                continue
        cuts[word['key']] = samples[left + start:left + stop]
    for key, clip in cuts.items():
        wav = work / f'{key}.wav'
        staged = work / f'{key}.m4a'
        if sys.byteorder != 'little':
            clip.byteswap()
        with wave.open(str(wav), 'wb') as stream:
            stream.setparams((1, 2, SAMPLE_RATE, 0, 'NONE', 'not compressed'))
            stream.writeframes(clip.tobytes())
        afconvert('-f', 'm4af', '-d', 'aac', '-b', AAC_BITRATE, wav, staged)
        if staged.stat().st_size < 256:
            raise ValueError('Generated audio is empty')
        staged.replace(output / staged.name)
    return len(cuts), remaining


async def request(text, voice, mp3):
    for attempt in range(3):
        try:
            boundaries = []
            with mp3.open('wb') as stream:
                speech = Communicate(text, voice['voice'], rate=voice['rate'], pitch=voice['pitch'],
                                     volume=voice['volume'], boundary='SentenceBoundary')
                async with asyncio.timeout(65):
                    async for packet in speech.stream():
                        if packet['type'] == 'audio':
                            stream.write(packet['data'])
                        elif packet['type'] == 'SentenceBoundary':
                            boundaries.append(packet)
            if mp3.stat().st_size < 256:
                raise ValueError('Provider returned empty audio')
            return boundaries
        except Exception as error:
            if attempt == 2:
                raise
            retry_after = error.headers.get('Retry-After', '') if isinstance(error, ClientResponseError) and error.headers else ''
            pause = max(3 * (2 ** attempt), int(retry_after) if retry_after.isdecimal() else 0)
            await asyncio.sleep(pause)


async def synthesize(words, voice, output, progress):
    with TemporaryDirectory(prefix='.dictionary-speech-', dir=output) as temporary:
        work = Path(temporary)
        mp3 = work / 'batch.mp3'
        text = '. '.join(word['text'] for word in words) + '.'
        boundaries = await request(text, voice, mp3)
        written, remaining = await asyncio.to_thread(encode_batch, mp3, work, words, boundaries, output)
    progress['written'] += written
    if progress['written'] // 250 > progress['reported']:
        progress['reported'] = progress['written'] // 250
        print(f"Dictionary audio: {progress['written']}/{progress['total']} clips written.", flush=True)
    if not remaining:
        return
    if len(words) == 1:
        raise ValueError(f"Speech boundaries could not be verified for {words[0]['text']}")
    middle = (len(remaining) + 1) // 2
    for part in (remaining[:middle], remaining[middle:]):
        if part:
            await synthesize(part, voice, output, progress)


async def main():
    data = json.load(sys.stdin)
    words = data['words']
    if not words or any(not FILE_KEY.fullmatch(word['key']) or not HEADWORD.fullmatch(word['text']) for word in words):
        raise ValueError('Expected Korean headwords and hexadecimal audio keys')
    output = Path(data['directory'])
    output.mkdir(parents=True, exist_ok=True)
    workers = int(os.environ.get('SOLO_DICTIONARY_AUDIO_CONCURRENCY', '5'))
    if not 1 <= workers <= 6:
        raise ValueError('Set SOLO_DICTIONARY_AUDIO_CONCURRENCY to a value from 1 to 6')
    batches = iter(words[first:first + BATCH_SIZE] for first in range(0, len(words), BATCH_SIZE))
    progress = {'written': 0, 'reported': 0, 'total': len(words), 'incomplete': 0}

    async def worker():
        for batch in batches:
            try:
                await synthesize(batch, data['voice'], output, progress)
            except Exception as error:
                progress['incomplete'] += 1
                print(f"Dictionary audio: {batch[0]['text']}…: {error}", file=sys.stderr, flush=True)

    await asyncio.gather(*(worker() for _ in range(workers)))
    print(f"Dictionary audio: {progress['written']}/{len(words)} clips written.")
    return int(progress['incomplete'] != 0)


if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
