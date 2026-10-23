import {test,expect} from '@playwright/test';

test('link de busca enquadra as capas, preserva a navegação e permite explorar o mapa',async({page})=>{
 // Uma câmera anterior pode estar distante do conjunto que a busca vai encontrar.
 await page.addInitScript(()=>sessionStorage.setItem('repertorio-camera-v3:referencias',JSON.stringify({zoom:.1,pan:{x:5000,y:5000}})));
 await page.goto('/?q=Abertura');
 const input=page.getByRole('textbox',{name:'Buscar inspiração'});
 await expect(input).toHaveValue('Abertura');
 await expect(page.locator('.result-row').filter({hasText:'Abertura criativa'})).toBeVisible();
 const camera=()=>page.evaluate(()=>{
  const c=(document.querySelector('.map-surface') as any)._cyreg.cy;
  const node=c.getElementById('ref:deck');
  return {zoom:c.zoom(),pan:c.pan(),bounds:node.renderedBoundingBox()};
 });
 await expect.poll(async()=>(await camera()).zoom).toBeGreaterThan(.1);
 const result=await camera(),panel=(await page.locator('.results-panel').boundingBox())!;
 expect(result.bounds.x1).toBeGreaterThan(72);
 expect(result.bounds.x2).toBeLessThan(panel.x);
 expect(result.bounds.y1).toBeGreaterThan(64);
 expect(result.bounds.y2).toBeLessThan(950);
 await page.getByRole('button',{name:'Aproximar',exact:true}).click();
 const moved=await camera();
 await input.fill('Textura');
 // Digitar não deve reposicionar o mapa ou alterar a busca antes do envio.
 expect((await camera()).zoom).toBe(moved.zoom);
 expect(new URL(page.url()).searchParams.get('q')).toBe('Abertura');
 await input.press('Enter');
 await expect(page.locator('.result-row').filter({hasText:'Textura verde'})).toBeVisible();
 expect(new URL(page.url()).searchParams.get('q')).toBe('Textura');
 await page.goBack();
 await expect(input).toHaveValue('Abertura');
 await expect(page.locator('.result-row').filter({hasText:'Abertura criativa'})).toBeVisible();
 await page.reload();
 await expect(input).toHaveValue('Abertura');
 await expect(page.locator('.result-row').filter({hasText:'Abertura criativa'})).toBeVisible();
 await page.getByRole('button',{name:'Limpar filtros',exact:true}).click();
 await expect(page.locator('.results-panel')).not.toBeVisible();
 expect(new URL(page.url()).searchParams.has('q')).toBe(false);
});

test('explora, exclui e restaura sem editar arquivos',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page.getByRole('link',{name:'Repertório, início'})).toBeVisible();
 const canvas=await page.locator('.map-stage').boundingBox();
 const viewport=page.viewportSize()!;
 expect(canvas!.width*canvas!.height/(viewport.width*viewport.height)).toBeGreaterThan(.95);
 expect((await page.locator('.workspace-bar').boundingBox())!.height).toBeLessThanOrEqual(48);
 await expect(page.locator('canvas').first()).toBeVisible();
 await page.getByRole('textbox',{name:'Buscar inspiração'}).fill('Abertura');
 await page.getByRole('button',{name:'Explorar',exact:true}).click();
 await page.locator('.result-row').filter({hasText:'Abertura criativa'}).click();
 await expect(page.locator('.detail-body h2')).toHaveText('Abertura criativa');
 await page.getByRole('button',{name:'Excluir deste espaço'}).click();
 await expect(page.getByRole('status',{name:'Notificação'})).toContainText('lixeira');
 await page.getByRole('button',{name:'Lixeira',exact:true}).click();
 await page.locator('.reference-card').filter({hasText:'Abertura criativa'}).click();
 await page.getByRole('button',{name:'Restaurar referência'}).click();
 await expect(page.getByRole('status',{name:'Notificação'})).toContainText('disponível');
 await page.getByRole('button',{name:'Mapa',exact:true}).click();
 await page.getByRole('button',{name:'Ver lista'}).click();
 await expect(page.locator('.reference-card').filter({hasText:'Abertura criativa'})).toBeVisible();
 expect(errors).toEqual([]);
});

test('agentes paralelos consultam e incorporam uma criação',async({request,page})=>{
 const projects=await (await request.get('/api/projects')).json();
 const sessions=await Promise.all(projects.map(async(p:any)=>(await (await request.post('/api/contexts',{data:{workspace_ids:['referencias'],project_id:p.id,demand:'Demanda de '+p.name}})).json())));
 expect(sessions[0].id).not.toBe(sessions[1].id);
 const searches=await Promise.all(sessions.map(async(c:any)=>(await (await request.post('/api/search',{data:{query:'Abertura',context_id:c.id}})).json())));
 expect(searches.every(x=>x.total>0)).toBeTruthy();
 const marketing=sessions.find((c:any)=>projects.find((p:any)=>p.id===c.project_id)?.name==='Marketing');
 const op=await (await request.post('/api/references',{data:{context_id:marketing.id,target_workspace_ids:['referencias'],request_key:'approved-e2e',user_requested:true,files:['carrossel.png'],data:{title:'Criação aprovada E2E',description:'Um novo carrossel',idea:'Conectar contraste e narrativa',techniques:['contraste'],intentions:['ABRIR'],source_reference_ids:['deck']}}})).json();
 await expect.poll(async()=>(await (await request.get('/api/operations/'+op.id)).json()).state).toBe('completed');
 await page.goto('/?ref='+op.ref_id);
 await expect(page.locator('.detail-body h2')).toHaveText('Criação aprovada E2E');
 await expect(page.locator('.detail-preview img')).toBeVisible();
 const pack=await (await request.post('/api/packs',{data:{context_id:sessions[0].id,title:'Nova inspiração',reference_ids:[op.ref_id]}})).json();
 expect(pack.references[0].id).toBe(op.ref_id);
});

test('sugestão aguarda revisão e configuração é acessível por teclado',async({request,page})=>{
 const project=(await (await request.get('/api/projects')).json()).find((p:any)=>p.name==='Marketing');
 const context=await (await request.post('/api/contexts',{data:{workspace_ids:['referencias'],project_id:project.id,demand:'Sugerir nova referência'}})).json();
 const op=await (await request.post('/api/references',{data:{context_id:context.id,target_workspace_ids:['referencias'],request_key:'pending-e2e',files:['carrossel.png'],data:{title:'Sugestão para revisar',description:'Uma ideia possível',idea:'Explorar outra leitura'}}})).json();
 await expect.poll(async()=>(await (await request.get('/api/operations/'+op.id)).json()).state).toBe('completed');
 await page.goto('/');
 await page.getByRole('button',{name:'Escolhas',exact:true}).click();
 await page.getByRole('button',{name:/Sugestões para o acervo/}).click();
 await expect(page.getByRole('button',{name:'Escolhas',exact:true})).toHaveAttribute('aria-current','page');
 await page.locator('.reference-card').filter({hasText:'Sugestão para revisar'}).click();
 await page.getByRole('button',{name:'Publicar no espaço'}).click();
 await expect(page.getByRole('status',{name:'Notificação'})).toContainText('disponível');
 await page.getByRole('button',{name:'Conectar agentes',exact:true}).focus();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('mobile sem transbordamento e navegação por link',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/?ref=deck');
 await expect(page.locator('.detail-body h2')).toHaveText('Abertura criativa');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.getByRole('button',{name:'Fechar detalhes'}).click();
 await expect(page.locator('canvas').first()).toBeVisible();
 await page.getByRole('textbox',{name:'Buscar inspiração'}).fill('Abertura');
 await page.getByRole('button',{name:'Explorar',exact:true}).click();
 await expect(page.locator('.result-row').first()).toBeVisible();
 await page.getByRole('button',{name:'Limpar filtros',exact:true}).click();
 await expect(page.locator('.results-panel')).not.toBeVisible();
 await page.getByRole('button',{name:'Legenda',exact:true}).click();
 await expect(page.locator('#map-legend').getByRole('button',{name:'Abrir',exact:true})).toBeVisible();
});

test('controles compactos preservam o mapa e a busca por teclado',async({page})=>{
 await page.goto('/');
 await expect(page.locator('canvas').first()).toBeVisible();
 const before=await page.locator('.map-stage').boundingBox();
 await page.keyboard.press('/');
 await expect(page.getByRole('textbox',{name:'Buscar inspiração'})).toBeFocused();
 await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Filtros',exact:true}).click();
 await expect(page.getByRole('region',{name:'Filtros do mapa'})).toBeVisible();
 expect(await page.locator('.map-stage').boundingBox()).toEqual(before);
 await page.getByLabel('Origem',{exact:true}).selectOption('acervo');
 await page.getByRole('button',{name:'Ver resultados'}).click();
 await expect(page.getByRole('region',{name:'Filtros do mapa'})).not.toBeVisible();
 await expect(page.locator('.filter-summary')).toBeVisible();
 await page.getByRole('button',{name:'Limpar filtros',exact:true}).click();
 await expect(page.locator('.filter-summary')).not.toBeVisible();
 await page.getByRole('button',{name:'Ver todo o mapa'}).click();
 expect(await page.locator('.map-stage').boundingBox()).toEqual(before);
});

test('eixo abre explicação, técnica e referências conectadas',async({page})=>{
 await page.goto('/');
 await page.locator('#map-legend').getByRole('button',{name:'Abrir',exact:true}).click();
 const panel=page.getByRole('complementary',{name:'Detalhes do momento'});
 await expect(panel.getByRole('heading',{name:'Abrir',exact:true})).toBeVisible();
 await panel.locator('.technique-index button').first().click();
 const technique=page.getByRole('complementary',{name:'Detalhes do papel'});
 await expect(technique).toBeVisible();
 await technique.locator('.result-row').filter({hasText:'Abertura criativa'}).click();
 // A referência abre em tela grande; a ficha completa fica a um clique.
 await expect(page.locator('.cinema-info h2')).toHaveText('Abertura criativa');
 await page.getByRole('button',{name:'Ficha completa'}).click();
 await expect(page.locator('.detail-body h2')).toHaveText('Abertura criativa');
});

test('tema claro e escuro persistem sem mudar a área do mapa',async({page})=>{
 await page.goto('/');
 await expect(page.locator('canvas').first()).toBeVisible();
 const bounds=await page.locator('.map-stage').boundingBox();
 await page.getByRole('button',{name:'Ativar modo claro',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await expect(page.locator('.map-stage')).toHaveCSS('background-color','rgb(247, 245, 240)');
 expect(await page.locator('.map-stage').boundingBox()).toEqual(bounds);
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.locator('#map-legend').getByRole('button',{name:'Abrir',exact:true}).click();
 await expect(page.locator('.technique-index button').first()).toHaveCSS('color','rgb(40, 37, 32)');
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Ativar modo escuro',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(page.locator('.map-stage')).toHaveCSS('background-color','rgb(18, 18, 18)');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});

test('prévia abre em destaque, passa os slides, aproxima e volta ao painel',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?ref=deck');
 await expect(page.locator('.detail-body h2')).toHaveText('Abertura criativa');
 await page.getByRole('button',{name:'Ver em destaque'}).click();
 const viewer=page.getByRole('dialog',{name:'Abertura criativa'});
 await expect(viewer).toBeVisible();
 await expect(viewer.locator('.viewer-bar span')).toHaveText('Visão geral · 1 de 2');
 const percent=viewer.getByRole('button',{name:'Ajustar à tela'});
 const stage=(await viewer.locator('.viewer-stage').boundingBox())!;
 await page.mouse.move(stage.x+stage.width/2,stage.y+stage.height/2);
 await page.mouse.wheel(0,-400);
 await expect(percent).not.toHaveText('100%');
 await page.keyboard.press('ArrowRight');
 await expect(viewer.locator('.viewer-bar span')).toHaveText('Slide 1 · 2 de 2');
 await expect(percent).toHaveText('100%');
 await expect(percent).toHaveText('100%');
 await viewer.locator('.viewer-stage img').click();
 await expect(percent).toHaveText('100%');
 const box=(await viewer.locator('.viewer-stage').boundingBox())!;
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
 await page.mouse.wheel(0,-400);
 await expect(percent).not.toHaveText('100%');
 await viewer.locator('.viewer-stage').dblclick();
 await expect(percent).toHaveText('100%');
 await viewer.getByRole('button',{name:'Aumentar zoom'}).click();
 await expect(percent).toHaveText('150%');
 await percent.click();
 await expect(percent).toHaveText('100%');
 await page.keyboard.press('Escape');
 await expect(viewer).toBeHidden();
 await expect(page.locator('.detail-body h2')).toHaveText('Abertura criativa');
 await expect(page.getByRole('button',{name:'Ver em destaque'})).toBeFocused();
 expect(errors).toEqual([]);
});

test('escolhas do agente: aprovar, comentar, cortar e abrir detalhes',async({request,page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const project=(await (await request.get('/api/projects')).json()).find((p:any)=>p.name==='Marketing');
 const context=await (await request.post('/api/contexts',{data:{workspace_ids:['referencias'],project_id:project.id,demand:'Palestra sobre contraste'}})).json();
 const pack=await (await request.post('/api/packs',{data:{context_id:context.id,title:'Abertura',reference_ids:['deck','free'],rationale:'Começar pelo contraste'}})).json();
 expect(pack.review_url).toContain('&escolha='+pack.id);
 await page.goto('/?escolha='+pack.id);
 await expect(page.getByRole('heading',{name:'O que eu separei para você.'})).toBeVisible();
 await expect(page.locator('.choice-head h2')).toHaveText('Abertura');
 await expect(page.getByRole('status').filter({hasText:'sem resposta'})).toContainText('2 sem resposta');
 const deck=page.locator('.choice-card').filter({hasText:'Abertura criativa'});
 await deck.getByRole('button',{name:'Aprovar'}).click();
 await expect(deck).toHaveClass(/approved/);
 await deck.getByRole('textbox').fill('Usar só a tipografia');
 await deck.getByRole('textbox').press('Enter');
 await page.locator('.choice-card').filter({hasText:'Textura verde'}).getByRole('button',{name:'Cortar'}).click();
 await expect(page.getByRole('status').filter({hasText:'sem resposta'})).toContainText('0 sem resposta');
 await expect.poll(async()=>(await (await request.get('/api/packs/'+pack.id)).json()).references[0].review?.note).toBe('Usar só a tipografia');
 await deck.getByRole('button',{name:'Ver detalhes de Abertura criativa'}).click();
 await expect(page.locator('.cinema-info h2')).toHaveText('Abertura criativa');
 await page.getByRole('button',{name:'Ficha completa'}).click();
 await expect(page.locator('.detail-body h2')).toHaveText('Abertura criativa');
 expect(errors).toEqual([]);
});
