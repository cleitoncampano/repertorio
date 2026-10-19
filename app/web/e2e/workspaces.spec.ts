import {test,expect} from '@playwright/test';

const evidence='/tmp/repertorio-workspaces-qa';

test('cria, renomeia, compartilha e exclui espaços diretamente sem restauração',async({page,request})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?workspace=referencias');
 await page.getByRole('button',{name:'Espaços',exact:true}).click();
 await page.getByRole('textbox',{name:'Nome do novo espaço'}).fill('GrowMate QA');
 await page.getByRole('button',{name:'Criar espaço',exact:true}).click();
 await expect(page.getByRole('heading',{name:'O repertório começa aqui.'})).toBeVisible();
 const grow=new URL(page.url()).searchParams.get('workspace')!;
 expect((await (await request.get('/api/graph?workspace_id='+grow)).json()).items).toEqual([]);
 await page.screenshot({path:evidence+'/espaco-vazio.png'});
 await page.getByRole('button',{name:'Espaços',exact:true}).click();
 await page.getByRole('button',{name:'Renomear GrowMate QA',exact:true}).click();
 await page.getByRole('textbox',{name:'Novo nome do espaço'}).fill('GrowMate QA novo');
 await page.getByRole('button',{name:'Salvar nome',exact:true}).click();
 await expect(page.getByRole('button',{name:'Renomear GrowMate QA novo',exact:true})).toBeVisible();
 await page.screenshot({path:evidence+'/seletor-escuro.png'});
 await page.locator('.space-enter').filter({hasText:'Referências'}).click();
 await page.goto('/?workspace=referencias&ref=deck');
 await expect(page.locator('.detail-body h2')).toHaveText('Abertura criativa');
 await page.getByRole('combobox',{name:'Espaço de destino'}).selectOption(grow);
 await page.getByRole('button',{name:'Adicionar ao espaço',exact:true}).click();
 await expect(page.locator('.reference-spaces p').first()).toContainText('GrowMate QA novo');
 await page.goto('/?workspace='+grow+'&ref=deck');
 await expect(page.locator('.detail-body h2')).toHaveText('Abertura criativa');
 await page.screenshot({path:evidence+'/referencia-compartilhada.png'});
 await page.getByRole('button',{name:'Excluir deste espaço',exact:true}).click();
 expect((await (await request.get('/api/references/deck?workspace_id=referencias')).json()).state).toBe('published');
  await page.getByRole('button',{name:'Lixeira',exact:true}).click();
  await expect(page.locator('.reference-card').filter({hasText:'Abertura criativa'})).toBeVisible();
 await page.getByRole('button',{name:'Espaços',exact:true}).click();
 await page.getByRole('button',{name:'Excluir espaço GrowMate QA novo',exact:true}).click();
 await expect(page.locator('.space-enter').filter({hasText:'GrowMate QA novo'})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Restaurar',exact:true})).toHaveCount(0);
  expect((await request.post('/api/workspaces/'+grow+'/state',{data:{deleted:false,expected_revision:3}})).status()).toBe(422);
  await page.locator('.space-enter').filter({hasText:'Referências'}).click();
 await page.reload();
  expect(new URL(page.url()).searchParams.get('workspace')).toBe('referencias');
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Ativar modo claro',exact:true}).click();
 await page.getByRole('button',{name:'Espaços',exact:true}).click();
 await page.screenshot({path:evidence+'/seletor-mobile-claro.png'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 expect(errors).toEqual([]);
});

test('seleção combinada abre referência do outro espaço e mantém destino explícito',async({page,request})=>{
 const destination=await (await request.post('/api/workspaces',{data:{name:'cVortex QA'}})).json();
 const projects=await (await request.get('/api/projects')).json();
 const context=await (await request.post('/api/contexts',{data:{project_id:projects.find((p:any)=>p.name==='Marketing').id,demand:'Inspiração combinada',workspace_ids:['referencias',destination.id]}})).json();
 const op=await (await request.post('/api/references',{data:{context_id:context.id,target_workspace_ids:[destination.id],request_key:'combined-spaces-e2e',user_requested:true,files:['carrossel.png'],data:{title:'Exclusiva cVortex QA',description:'Só no destino',idea:'Referência exclusiva'}}})).json();
 await expect.poll(async()=>(await (await request.get('/api/operations/'+op.id)).json()).state).toBe('completed');
 expect((await request.get('/api/references/'+op.ref_id+'?workspace_id=referencias')).status()).toBe(404);
 const pack=await (await request.post('/api/packs',{data:{context_id:context.id,title:'Dois repertórios',reference_ids:['deck',op.ref_id]}})).json();
 await page.goto(pack.review_url);
 await expect(page.locator('.choice-head')).toContainText('cVortex QA');
 await expect(page.locator('.choice-head')).toContainText('Referências');
 await page.getByRole('button',{name:'Ver detalhes de Exclusiva cVortex QA'}).click();
 await expect(page.locator('.detail-body h2')).toHaveText('Exclusiva cVortex QA');
 await page.screenshot({path:evidence+'/escolhas-combinadas.png'});
 await page.getByRole('button',{name:'Fechar detalhes',exact:true}).click();
 await page.getByRole('button',{name:'Espaços',exact:true}).click();
 await page.locator('.space-enter').filter({hasText:'cVortex QA'}).click();
 await expect(page.locator('.choice-head')).toHaveCount(0);
 await expect(page.getByRole('textbox',{name:'Buscar inspiração'})).toHaveValue('');
 await page.reload();
 await expect(page.locator('.workspace-current')).toHaveText('cVortex QA');
});

test('move pela interface preservando outros vínculos',async({page,request})=>{
 const source=await (await request.post('/api/workspaces',{data:{name:'Origem movimento QA'}})).json();
 const target=await (await request.post('/api/workspaces',{data:{name:'Destino movimento QA'}})).json();
 const deck=await (await request.get('/api/references/deck?workspace_id=referencias')).json();
 expect((await request.post('/api/references/deck/workspaces',{data:{source_workspace_id:'referencias',target_workspace_ids:[source.id],expected_membership_revision:deck.membership_revision}})).ok()).toBeTruthy();
 await page.goto('/?workspace='+source.id+'&ref=deck');
 await expect(page.locator('.detail-body h2')).toHaveText('Abertura criativa');
 await page.getByRole('combobox',{name:'Espaço de destino'}).selectOption(target.id);
 await page.getByRole('button',{name:'Mover para o espaço',exact:true}).click();
 await expect(page.locator('.detail-panel')).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'O repertório começa aqui.'})).toBeVisible();
 expect((await request.get('/api/references/deck?workspace_id='+source.id)).status()).toBe(404);
 expect((await (await request.get('/api/references/deck?workspace_id='+target.id)).json()).state).toBe('published');
 expect((await (await request.get('/api/references/deck?workspace_id=referencias')).json()).state).toBe('published');
});

test('excluir todos os espaços permite criar e voltar a trabalhar',async({page,request})=>{
 const spaces=await (await request.get('/api/workspaces')).json();
 for(const space of spaces)expect((await request.post('/api/workspaces/'+space.id+'/state',{data:{deleted:true,expected_revision:space.revision}})).ok()).toBeTruthy();
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Seu repertório, em espaços.'})).toBeVisible();
 await page.getByRole('button',{name:'Ver espaços',exact:true}).click();
 await page.getByRole('textbox',{name:'Nome do novo espaço'}).fill('Novo começo QA');
 await page.getByRole('button',{name:'Criar espaço',exact:true}).click();
 await expect(page.getByRole('heading',{name:'O repertório começa aqui.'})).toBeVisible();
});
