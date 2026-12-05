import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { inventory } from '../../site/assets/js/skills/advanced/inventory.js';
import { labels, levels } from '../../site/assets/js/skills/advanced/copy.js';
import { overviewLayout, branchLayout, nearestNode } from '../../site/assets/js/skills/advanced/layout.js';
import { buildSkillSearch } from '../../site/assets/js/skills/advanced/search.js';
import { projects } from '../../site/assets/js/project-data.js';

const rows = JSON.parse(await readFile(new URL('./fixtures/task10_4_approved.json',import.meta.url)));
const { skills, branches } = inventory;
const totals = {advanced:14, intermediate:27, foundation:9, learning:20, planned:21};
const slug = title => title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const exact = [
  'languages','engineering','web','math','ml','deep','tools','autonomy',
];

test('Every owner-approved name, stable ID, branch and proficiency matches the separate approved fixture', () => {
  assert.equal(skills.length,91);
  assert.equal(new Set(skills.map(s=>s.id)).size,91);
  assert.deepEqual(branches.map(b=>b.id),exact);
  assert.deepEqual(branches.map(b=>b.title.en),Object.values(rows).map(b=>b.name));
  for(const branch of exact){
    const expected=rows[branch].skills.map(({name,level})=>({id:slug(name),name,level}));
    const actual=skills.filter(skill=>skill.branch===branch).map(skill=>({id:skill.id,name:skill.name.en,level:skill.level}));
    assert.deepEqual(actual,expected,branch);
  }
  assert.deepEqual(Object.keys(levels),Object.keys(totals));
  for(const [level,count] of Object.entries(totals))assert.equal(skills.filter(skill=>skill.level===level).length,count,level);
});

test('Excluded terms and project technologies create no skills, and combined skills stay combined', () => {
  const excluded=[
    'C','C++','HTML & CSS','Flet','Inferential Statistics','Hypothesis Testing','Probability Distributions',
    'Correlation & Regression','Differential Equations','Numerical Methods','Model Validation','Hyperparameter Tuning',
    'Matplotlib','Seaborn','TensorFlow','Keras','Backpropagation','Transfer Learning','YOLO','Object Tracking',
    'Image Segmentation','Data Augmentation','Application Deployment','Python Environment Management',
    'AI-Assisted Development','Simulation Environments','Decision Making','Research Methods',
  ];
  const names=new Set(skills.map(skill=>skill.name.en));
  for(const name of excluded)assert(!names.has(name),name);
  assert(names.has('Matplotlib & Seaborn'));
  assert(names.has('TensorFlow & Keras'));
  assert(projects.find(project=>project.id==='roadsense').technologies.includes('YOLO'));
  assert.equal(skills.find(skill=>skill.id==='cloudflare-workers').level,'planned');
  assert(skills.find(skill=>skill.id==='cloudflare-workers').links.some(link=>link.project==='portfolio'&&link.type==='used'));
});

test('Each approved locale has complete names, definitions and project-link terminology', () => {
  assert.deepEqual(Object.keys(labels),['en','ru','kk']);
  for(const locale of ['en','ru','kk']){
    const localized=name=>assert(name?.[locale]?.trim());
    for(const branch of branches){localized(branch.title);for(const group of branch.groups)localized(group.title);}
    for(const skill of skills){
      localized(skill.name);localized(skill.description);
      assert(skill.description[locale].length>=24,skill.id);
      assert(branches.find(branch=>branch.id===skill.branch).groups.some(group=>group.id===skill.group));
    }
    assert.deepEqual(Object.keys(labels[locale].definitions),Object.keys(totals));
    assert.deepEqual(Object.keys(labels[locale].relation),['used','activity','planned']);
    assert.doesNotMatch(skills.map(skill=>skill.description[locale]).join(' '),/enterprise expert|certified expert|профессиональный сертификат/i);
  }
});

test('Every project relation uses an actual catalog ID, respects planned status and avoids unsupported claims', () => {
  const valid=new Map(projects.map(project=>[project.id,project]));
  let links=0;
  for(const skill of skills){
    assert.equal(new Set(skill.links.map(row=>row.project)).size,skill.links.length);
    for(const relation of skill.links){
      const project=valid.get(relation.project);
      assert(project);
      assert.notEqual(project.id,'myflow');
      assert(['used','activity','planned'].includes(relation.type));
      assert.equal(relation.type==='planned',project.status==='planned');
      ++links;
    }
  }
  assert(links>=25);
  assert(!skills.find(skill=>skill.id==='rest-api').links.some(row=>row.project==='fighttrack'));
});

test('Canonical, localized, abbreviated and branch-name search combines correctly with levels', () => {
  const expected={ Python:'python', 'Random Forest':'random-forest', CNN:'convolutional-neural-networks',
    RNN:'recurrent-neural-networks', SVM:'support-vector-machines', ROS:'ros-2', PyTorch:'pytorch', 'Path Planning':'path-planning' };
  for(const locale of ['en','ru','kk']){
    const search=buildSkillSearch(skills,branches,locale);
    for(const [word,id] of Object.entries(expected)) assert(search(word,'').some(skill=>skill.id===id),word);
    for(const [level,count] of Object.entries(totals))assert.equal(search('',level).length,count);
    assert.equal(search('CNN','advanced').length,0);
    assert.equal(search('CNN','planned')[0].id,'convolutional-neural-networks');
    assert.deepEqual(new Set(search(branches[4].title[locale],'').map(skill=>skill.branch)),new Set(['ml']));
  }
  assert.equal(buildSkillSearch(skills,branches,'kk')('Тірек векторлары','intermediate')[0].id,'support-vector-machines');
  assert.equal(buildSkillSearch(skills,branches,'ru')('случайный лес','advanced')[0].id,'random-forest');
});

test('Layouts are deterministic and represent the eight roots or exactly one branch, independently of filters', () => {
  for(const width of [280,350,660,1000,1248])for(const unit of [1,2]){
    const overview=overviewLayout(width,unit,branches);
    assert.equal(overview.nodes.length,8);
    assert.equal(overview.wires.length,8);
    assert(overview.nodes.every(node=>node.kind==='branch'));
    assert.deepEqual(overview,overviewLayout(width,unit,branches));
    for(const branch of branches){
      const members=skills.filter(skill=>skill.branch===branch.id);
      const layout=branchLayout(width,unit,branch,members);
      assert.deepEqual(new Set(layout.nodes.map(n=>n.id)),new Set(members.map(s=>s.id)));
      assert.equal(layout.headings.length,branch.groups.length);
      assert(layout.nodes.every(node=>node.x>=0&&node.x<=width&&node.y>=0&&node.y<=layout.height));
    }
  }
  const {nodes}=overviewLayout(1248,1,branches);
  assert.equal(nearestNode(nodes,'languages',[1,0],new Set(exact)),'engineering');
  assert.equal(nearestNode(nodes,'languages',[1,0],new Set(['math'])),'math');
});
