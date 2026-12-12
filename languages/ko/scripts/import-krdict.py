"""Build SoloLanguages' graded bank from NIKL's official JSON zip (CC BY-SA 2.0 KR)."""

import argparse
from collections import Counter
from html import unescape
import json
from pathlib import Path
import re
import unicodedata
from zipfile import ZipFile

import xlrd

LEVELS = {"초급": 0, "중급": 1, "고급": 2}
TOPICS = {"인간": 0, "삶": 1, "사회 생활": 2, "정치와 행정": 2, "경제 생활": 3, "문화": 4,
          "교육": 5, "자연": 6, "동식물": 6, "개념": 7, "언어": 8, "종교": 9, "의생활": 1,
          "식생활": 10, "주생활": 1, "과학": 11, "스포츠": 4}
PARTICLES = {"조사", "접사", "어미", "품사 없음"}
HEADWORD = re.compile(r"[가-힣]+(?: [가-힣]+)*\Z")
BAD_GLOSS = re.compile(r"[가-힣<>\u4e00-\u9fff]")
TRANSLATION_PLACEHOLDER = re.compile(r"^\(?không có từ (?:tương ứng|tương đương)\)?[.]?$", re.IGNORECASE)


def nodes(value):
    return value if isinstance(value, list) else [value] if isinstance(value, dict) else []


def features(item):
    return {feature['att']: feature.get('val', '') for feature in nodes(item.get('feat'))}


def clean(value):
    return unicodedata.normalize('NFC', ' '.join(unescape(value or '').split()))


def vietnamese(entry):
    result = []
    for sense in nodes(entry.get('Sense')):
        for item in nodes(sense.get('Equivalent')):
            translation = features(item)
            if translation.get('language') != '베트남어':
                continue
            gloss = clean(translation.get('lemma'))
            if len(gloss) < 2 or BAD_GLOSS.search(gloss) or TRANSLATION_PLACEHOLDER.fullmatch(gloss) or not any(c.isalpha() for c in gloss):
                gloss = clean(translation.get('definition'))
            if (2 <= len(gloss) <= 155 and not BAD_GLOSS.search(gloss) and not TRANSLATION_PLACEHOLDER.fullmatch(gloss)
                    and gloss.casefold() not in {g.casefold() for g in result}):
                result.append(gloss)
        if len(result) >= 3:
            break
    return result[:3]


def study_ranks(wordlist):
    sheet = xlrd.open_workbook(wordlist).sheet_by_index(0)
    ranks = {}
    rows = sheet.get_rows()
    next(rows)
    for row in rows:
        rank, written, *_ = [cell.value for cell in row]
        word = re.sub(r'\d+$', '', clean(written))
        if word:
            rank = int(rank) if isinstance(rank, float) and rank > 0 else 100_000
            ranks[word] = min(ranks.get(word, rank), rank)
    return ranks


def bank_of(archive, ranks):
    words = {}
    with ZipFile(archive) as source:
        for name in sorted(source.namelist()):
            if not name.endswith('.json'):
                continue
            with source.open(name) as document:
                entries = json.load(document)['LexicalResource']['Lexicon']['LexicalEntry']
            for entry in entries:
                attributes = features(entry)
                level = LEVELS.get(attributes.get('vocabularyLevel'))
                if level is None or attributes.get('partOfSpeech') in PARTICLES:
                    continue
                word = next((clean(features(lemma).get('writtenForm')) for lemma in nodes(entry.get('Lemma'))
                             if HEADWORD.fullmatch(clean(features(lemma).get('writtenForm')))), '')
                if not word or (level == 2 and word not in ranks):
                    continue
                glosses = vietnamese(entry)
                if not glosses:
                    continue
                pronunciation = next((features(form).get('pronunciation', '') for form in nodes(entry.get('WordForm'))
                                      if features(form).get('type') == '발음'), '')
                category = attributes.get('semanticCategory', '').split('>')[0].strip()
                code = int(entry['val'])
                row = (code, word, '; '.join(glosses), level, TOPICS.get(category, -1), clean(pronunciation))
                old = words.get(word)
                if old is None or (level, int(attributes.get('homonym_number', '0') or 0), code) < old[0]:
                    words[word] = ((level, int(attributes.get('homonym_number', '0') or 0), code), row)
            del entries
    return sorted((item[1] for item in words.values()), key=lambda item: (item[3], ranks.get(item[1], 100_001), item[1]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('wordlist', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    rows = bank_of(args.archive, study_ranks(args.wordlist))
    args.output.write_text('[\n' + ',\n'.join(json.dumps(row, ensure_ascii=False, separators=(',', ':')) for row in rows) + '\n]\n', encoding='utf-8')
    print('Entries by source level:', dict(Counter(row[3] for row in rows)))
    print('Entries by topic:', dict(Counter(row[4] for row in rows)))


if __name__ == '__main__':
    main()
