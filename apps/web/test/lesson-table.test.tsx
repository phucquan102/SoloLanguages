import {expect,it} from 'vitest';
import {render,screen,within} from '@testing-library/react';
import {BlockView} from '../src/components/BlockView.tsx';
it('renders a lesson table with an accessible caption, headers and aligned cells',()=>{
 render(<BlockView lang="xx" block={{kind:'table',caption:{vi:'Các dạng từ'},columns:[{vi:'Gốc'},{vi:'Lịch sự'}],rows:[['alpha','beta'],['gamma','delta']]}}/>);
 const table=screen.getByRole('table',{name:'Các dạng từ'});
 expect(within(table).getAllByRole('columnheader').map(x=>x.textContent)).toEqual(['Gốc','Lịch sự']);
 expect(within(table).getAllByRole('row')).toHaveLength(3);
 expect(within(table).getByRole('cell',{name:'beta'})).toBeTruthy();
});
