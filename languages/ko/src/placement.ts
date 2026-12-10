import type { Placement } from '@solo/language-sdk';

export const placement = {
  course: 'topik', levels: ['1', '2', '3', '4', '5', '6'],
  testId:'ko:placement:quick-v1',
  checkpoints:[
    {id:'hangul',labels:{vi:'Đọc Hangul'},questionIds:[1,2,3,4].map(i=>`ko:placement:quick-${i}`),targetDayId:'ko:day:t1-day1',minimumCorrect:3},
    {id:'basic',labels:{vi:'Nền tảng sơ cấp'},questionIds:[5,6,7,8].map(i=>`ko:placement:quick-${i}`),targetDayId:'ko:day:t11-day41',minimumCorrect:3},
    {id:'everyday',labels:{vi:'Hiểu tình huống sơ cấp'},questionIds:[9,10,11,12].map(i=>`ko:placement:quick-${i}`),targetDayId:'ko:day:s2u1-day1',minimumCorrect:3},
  ],
} as const satisfies Placement;
