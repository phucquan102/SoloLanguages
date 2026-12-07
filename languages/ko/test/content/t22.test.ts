import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t15OwnForms,t15RequestForms,t15GrammarManifest} from '../../src/content/manifest/topik1-t15.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t12VerbForms} from '../../src/content/manifest/topik1-t12.ts';
import {t13Forms} from '../../src/content/manifest/topik1-t13.ts';
import {t14OwnForms,t14PurposeForms,t14ProposalForms} from '../../src/content/manifest/topik1-t14.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u22.ts';
import {t19Slugs,t19Rows,t19GrammarManifest,t19OwnForms,t19ReasonForms,t19FutureForms,t19Directions} from '../../src/content/manifest/topik1-t19.ts';
import {t18Slugs,t18Rows,t18GrammarManifest,t18OwnForms,t18ReasonForms,t18FutureForms} from '../../src/content/manifest/topik1-t18.ts';
import {t17Slugs,t17Rows,t17GrammarManifest,t17OwnForms,t17AbilityForms,t17HelpForms} from '../../src/content/manifest/topik1-t17.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {sentenceVocabulary} from '../../src/content/topik1/lesson-template.ts';
import {vocabIdsInText} from '../../src/content/authoring-checks.ts';
import {t21Slugs,t21Rows,t21GrammarManifest,t21ConstructedForms} from '../../src/content/manifest/topik1-t21.ts';
import {t20FutureForms} from '../../src/content/topik1/lesson-template.ts';
import {t22Slugs,t22Rows,t22GrammarManifest,t22OwnForms,t22ConstructedForms} from '../../src/content/manifest/topik1-t22.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t22Slugs.map(s=>`t22-${s}`);
const earlier=topik1VocabManifest.filter(r=>Number(r.unitId.split(':t')[1])<22);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest,t15GrammarManifest,t17GrammarManifest,t18GrammarManifest,t19GrammarManifest,t21GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
const comprehensionListening={
 'ko:question:t22-listen-phone-pick-1':{heard:'메시지를 남기세요',answer:'네, 메시지를 남기겠어요'},
 'ko:question:t22-read-messages-pick-1':{heard:'저녁 여섯 시에 다시 전화하려고 해요',answer:'저녁 여섯 시'},
 'ko:question:t22-consolidation-pick-1':{heard:'제가 문자 메시지를 보내겠어요',answer:'문자 메시지를 보내요'},
 'ko:assessment:t22-day84-assessment-25':{heard:'다시 연결해 주세요',answer:'네, 다시 연결하겠어요'},
 'ko:assessment:t22-day85-assessment-36':{heard:'제가 친구에게 메시지를 보내겠어요',answer:'친구에게 메시지를 보내요'},
};
registerTopikSuite({name:'T22',unitId:'ko:unit:t22',slugs,schedule,days:[82,83,84,85],wordCount:12,vocabRows:t22Rows,earlierRows:earlier,grammarRows:t22GrammarManifest,reviewOnlyLessons:slugs.slice(2),comprehensionListening,
 inflections:[...t11PastForms.map(f=>({lemma:f.vocabHeadword??f.lemma,forms:[f.past,...(f.full?[f.full]:[])],at:-1})),...t12VerbForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.formal,f.formalQuestion,...('alternative'in f?[f.alternative]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:-1},...t13Forms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...t14OwnForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion],at:-1})),...[...t14PurposeForms,...t14ProposalForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t15OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t15RequestForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.alternative,f.formal,f.formalQuestion,f.formalRequest],at:-1})),...t17OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t17AbilityForms.map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t17HelpForms.map(f=>({lemma:f.lemma,forms:[f.form,f.formal,f.formalQuestion,f.formalRequest],at:-1})),...t18OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...[...t18ReasonForms,...t18FutureForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t19OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...[...t19ReasonForms,...t19FutureForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t19Directions.map(f=>({...f,at:-1})),...t20FutureForms.map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t21ConstructedForms.map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t22OwnForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion,f.polite.slice(0,-1)],at:f.at})),...t22ConstructedForms.map(f=>({lemma:f.lemma,forms:[f.form],at:f.at})),{lemma:"남기다",forms:["남기세요","남기십시오"],at:5},{lemma:'있어요',forms:['있지만'],at:-1}],
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t22GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 strictSpacingIds:['ko:question:t22-activities-type-2'],wrongForms:['읽으래요','만들을래요','듣을래요','만들으래요','들겠어요','들기예요','만들는','만들으는','들기','듣으기'],names:['민수','지은','수진','서울','부산'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i<2?'vocabulary':i<5?'grammar':i===5?'listening':'reading'])),
 checkpoint:{day:85,counts:[4,4,12],reviews:[['Ôn ngày82',4],['Ôn ngày83',4],['Ôn T19–T21',4]]},dailyDays:[82,83,84],unitFile:'languages/ko/src/content/topik1/u22.ts',
 acceptToken:(token,at)=>(at>=4&&/^것(?:을|이|에)?$/u.test(token))||/^[영공일이삼사오육칠팔구십백천만]+(?:이에요|예요)?$/u.test(token)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|한|두|세|네|다섯|여섯|일곱|여덟|아홉)?$/u.test(token)||[...earlier,...t22Rows.filter(r=>slugs.indexOf(r.lessonSlug)<=at)].some(r=>['verb','adjective'].includes(r.pos)&&['고','지','지만'].some(tail=>token===r.hangul.slice(0,-1)+tail)),
});
