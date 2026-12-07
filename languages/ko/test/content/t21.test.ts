import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t15OwnForms,t15RequestForms,t15GrammarManifest} from '../../src/content/manifest/topik1-t15.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t12VerbForms} from '../../src/content/manifest/topik1-t12.ts';
import {t13Forms} from '../../src/content/manifest/topik1-t13.ts';
import {t14OwnForms,t14PurposeForms,t14ProposalForms} from '../../src/content/manifest/topik1-t14.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u21.ts';
import {t19Slugs,t19Rows,t19GrammarManifest,t19OwnForms,t19ReasonForms,t19FutureForms,t19Directions} from '../../src/content/manifest/topik1-t19.ts';
import {t18Slugs,t18Rows,t18GrammarManifest,t18OwnForms,t18ReasonForms,t18FutureForms} from '../../src/content/manifest/topik1-t18.ts';
import {t17Slugs,t17Rows,t17GrammarManifest,t17OwnForms,t17AbilityForms,t17HelpForms} from '../../src/content/manifest/topik1-t17.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {sentenceVocabulary} from '../../src/content/topik1/lesson-template.ts';
import {vocabIdsInText} from '../../src/content/authoring-checks.ts';
import {t21Slugs,t21Rows,t21GrammarManifest,t21ConstructedForms} from '../../src/content/manifest/topik1-t21.ts';
import {t20FutureForms} from '../../src/content/topik1/lesson-template.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t21Slugs.map(s=>`t21-${s}`);
const earlier=topik1VocabManifest.filter(r=>Number(r.unitId.split(':t')[1])<21);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest,t15GrammarManifest,t17GrammarManifest,t18GrammarManifest,t19GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
const comprehensionListening={
 'ko:question:t21-listen-intentions-pick-1':{heard:'지은 씨는 민수 씨에게 편지를 쓰려고 해요',answer:'민수 씨'},
 'ko:question:t21-read-gifts-pick-1':{heard:'민수 씨는 수진 씨에게 편지를 보내요',answer:'편지'},
 'ko:question:t21-read-plans-pick-1':{heard:'같이 책을 읽읍시다',answer:'책을 읽어요'},
 'ko:question:t21-consolidation-pick-1':{heard:'내일 친구에게 책을 보내려고 해요',answer:'책을 보내려고 해요'},
 'ko:assessment:t21-day80-assessment-21':{heard:'지은 씨는 수진 씨에게 책을 보내려고 해요',answer:'수진 씨에게 책을 보내요'},
 'ko:assessment:t21-day81-assessment-36':{heard:'오늘 도서관에서 책을 읽으려고 해요',answer:'도서관에서 책을 읽으려고 해요'},
};
registerTopikSuite({name:'T21',unitId:'ko:unit:t21',slugs,schedule,days:[78,79,80,81],wordCount:0,vocabRows:t21Rows,earlierRows:earlier,grammarRows:t21GrammarManifest,reviewOnlyLessons:slugs,comprehensionListening,
 inflections:[...t11PastForms.map(f=>({lemma:f.vocabHeadword??f.lemma,forms:[f.past,...(f.full?[f.full]:[])],at:-1})),...t12VerbForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.formal,f.formalQuestion,...('alternative'in f?[f.alternative]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:-1},...t13Forms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...t14OwnForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion],at:-1})),...[...t14PurposeForms,...t14ProposalForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t15OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t15RequestForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.alternative,f.formal,f.formalQuestion,f.formalRequest],at:-1})),...t17OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t17AbilityForms.map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t17HelpForms.map(f=>({lemma:f.lemma,forms:[f.form,f.formal,f.formalQuestion,f.formalRequest],at:-1})),...t18OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...[...t18ReasonForms,...t18FutureForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t19OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...[...t19ReasonForms,...t19FutureForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t19Directions.map(f=>({...f,at:-1})),...t20FutureForms.map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t21ConstructedForms.map(f=>({lemma:f.lemma,forms:[f.form],at:f.at})),{lemma:'있어요',forms:['있지만'],at:-1}],
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t21GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 strictSpacingIds:['ko:question:t21-cannot-type-3'],wrongForms:['듣으려고','읽려고','만들으려고','만들읍시다','듣읍시다','걷으려고'],names:['민수','지은','수진','서울','부산'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i<4?'grammar':i===4?'listening':'reading'])),
 checkpoint:{day:81,counts:[4,4,12],reviews:[['Ôn ngày78',4],['Ôn ngày79',4],['Ôn T17–T19',4]]},dailyDays:[78,79,80],unitFile:'languages/ko/src/content/topik1/u21.ts',
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+(?:이에요|예요)?$/u.test(token)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|한|두|세|네|다섯|여섯|일곱|여덟|아홉)?$/u.test(token)||[...earlier,...t21Rows.filter(r=>slugs.indexOf(r.lessonSlug)<=at)].some(r=>['verb','adjective'].includes(r.pos)&&['고','지','지만'].some(tail=>token===r.hangul.slice(0,-1)+tail)),
});
