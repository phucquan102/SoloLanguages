import {expect,it} from 'vitest';
import {lessonBlockSchema} from '../src/index.ts';
it('validates localized rectangular tables and rejects missing or mismatched cells',()=>{
 const table={kind:'table',caption:{vi:'Dạng từ'},columns:[{vi:'Từ gốc'},{vi:'Dạng lịch sự'}],rows:[['alpha','beta']]};
 expect(lessonBlockSchema.safeParse(table).success).toBe(true);
 for(const rows of [[['alpha']], [['alpha','beta','gamma']], [], [['','beta']]]) expect(lessonBlockSchema.safeParse({...table,rows}).success).toBe(false);
});
