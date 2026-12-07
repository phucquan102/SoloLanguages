import {fireEvent,render,screen}from'@testing-library/react';
import {it,expect,vi}from'vitest';
import {QuestionView}from'../src/components/QuestionView.tsx';
import {SpeechProvider}from'../src/speech/SpeechProvider.tsx';
import {choice,click}from'./fixtures.tsx';
it('keeps illustrations attached to original answers after shuffle and restored selection',()=>{
 const src='data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E';
 const question=choice('pictures',['two-bottles','three-bottles'],0,{optionImages:[{src,alt:{vi:'Hai chai nước'}},{src,alt:{vi:'Ba chai nước'}}]});
 const submit=vi.fn(),draft=vi.fn();
 const view=(initialInput?:number)=><SpeechProvider speech={undefined}><QuestionView question={question} lang="xx" locked={false} submitLabel="Chọn" seed="shuffled-pictures" listening={false} initialInput={initialInput} onInput={draft} onSubmit={submit}/></SpeechProvider>;
 const rendered=render(view());expect(screen.getAllByRole('img')).toHaveLength(2);expect(screen.queryByText('two-bottles')).toBeNull();
 fireEvent.click(screen.getByRole('radio',{name:'Hai chai nước'}));click('Chọn');expect(submit).toHaveBeenCalledWith(0);expect(draft).toHaveBeenCalledWith(0);
 rendered.rerender(view(1));expect((screen.getByRole('radio',{name:'Ba chai nước'})as HTMLInputElement).checked).toBe(true);
});
