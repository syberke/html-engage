import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { menuIcon } from '../js/core/menu-icons.js';
import { adminMenu, boothMenu, menuItems } from '../js/core/menu.js';

const css = ['icons','outline'].map(name=>readFileSync(new URL('../css/'+name+'.css', import.meta.url), 'utf8')).join('');
function check(name) {
  assert.match(name,/^(?:reicon|tabler):[a-z0-9-]+$/);
  assert.ok(!name.endsWith('-filled'));
  assert.ok(css.includes('.'+name.replace(':','-')+' {'),name);
}

test('dashboard uses the regular Iconify home smile in every context',()=>{
  for (const key of ['home','workspace']) assert.equal(menuIcon(key),'reicon:home-smile');
  for (const menu of [adminMenu,boothMenu]) assert.equal(menu[0][1],menuIcon('home'));
});

test('every navigation item resolves to a local outline icon',()=>{
  for (const [key] of menuItems) check(menuIcon(key));
  for (const [,icon,children] of [...adminMenu,...boothMenu]) {
    if (icon) check(icon);
    for (const [key,,section] of children || []) check(menuIcon(key,section));
  }
});
