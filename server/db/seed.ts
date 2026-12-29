import type Database from 'better-sqlite3';

export const seedDatabaseContent = (
  targetDb: Database.Database,
  options: { seedStarterContent: boolean; keeperPasswordHash: string }
) => {
  const { seedStarterContent, keeperPasswordHash } = options;

  // 1. Seed de Cenas
  const sceneCount = (targetDb.prepare('SELECT COUNT(*) as count FROM scenes').get() as { count: number }).count;
  if (sceneCount === 0) {
    const insertScene = targetDb.prepare(`
      INSERT INTO scenes (id, name, type, image_url, grid_size, grid_cell, show_grid, grid_opacity, background_color, description, visible_to_players)
      VALUES (@id, @name, @type, @image_url, @grid_size, @grid_cell, @show_grid, @grid_opacity, @background_color, @description, @visible_to_players)
    `);

    if (seedStarterContent) {
      insertScene.run({
        id: 'scene-corbitt-tactical',
        name: 'The Corbitt House - Grid Tático',
        type: 'grid',
        image_url: null,
        grid_size: 5000,
        grid_cell: 60,
        show_grid: 1,
        grid_opacity: 0.5,
        background_color: '#0a0c0a',
        description: 'Grade tática com snap para exploração e combate',
        visible_to_players: 1,
      });
      insertScene.run({
        id: 'scene-corbitt-blueprint',
        name: 'The Corbitt House - Planta Baixa',
        type: 'image',
        image_url: '/mapas/corbitt_house.svg',
        grid_size: 3200,
        grid_cell: 60,
        show_grid: 0,
        grid_opacity: 0.25,
        background_color: '#0d1310',
        description: 'Planta arquitetônica de época da Mansão Corbitt (1920)',
        visible_to_players: 0,
      });
      insertScene.run({
        id: 'scene-arkham-map',
        name: 'Arkham 1920 - Mapa Urbano',
        type: 'image',
        image_url: '/mapas/arkham_map.svg',
        grid_size: 4000,
        grid_cell: 60,
        show_grid: 0,
        grid_opacity: 0.2,
        background_color: '#0c110e',
        description: 'Levantamento cartográfico do Condado de Essex e Arkham',
        visible_to_players: 0,
      });
      targetDb
        .prepare('INSERT OR REPLACE INTO game_settings (key, value) VALUES (?, ?)')
        .run('active_scene_id', 'scene-corbitt-tactical');
    } else {
      insertScene.run({
        id: 'scene-main-grid',
        name: 'Cena Inicial - Grid Tático',
        type: 'grid',
        image_url: null,
        grid_size: 5000,
        grid_cell: 60,
        show_grid: 1,
        grid_opacity: 0.5,
        background_color: '#0a0c0a',
        description: 'Cena tática inicial da história',
        visible_to_players: 1,
      });
      targetDb
        .prepare('INSERT OR REPLACE INTO game_settings (key, value) VALUES (?, ?)')
        .run('active_scene_id', 'scene-main-grid');
    }
  } else {
    const anyVisible = targetDb.prepare('SELECT id FROM scenes WHERE visible_to_players = 1 LIMIT 1').get();
    if (!anyVisible) {
      targetDb.prepare("UPDATE scenes SET visible_to_players = 1 WHERE id = 'scene-corbitt-tactical' OR rowid = 1").run();
    }
  }

  // 2. Seed inicial de investigadores
  const invCount = (targetDb.prepare('SELECT COUNT(*) as count FROM investigators').get() as { count: number }).count;
  if (invCount === 0 && seedStarterContent) {
    const insertInv = targetDb.prepare(`
      INSERT INTO investigators (
        id, name, occupation,
        hp_current, hp_max, san_current, san_max,
        mp_current, mp_max, luck, characteristics
      ) VALUES (
        @id, @name, @occupation,
        @hp_current, @hp_max, @san_current, @san_max,
        @mp_current, @mp_max, @luck, @characteristics
      )
    `);

    const defaultInvestigators = [
      {
        id: 'inv-01',
        name: 'Tíbio Murrigan',
        occupation: 'Occult Antiquarian',
        hp_current: 10,
        hp_max: 10,
        san_current: 62,
        san_max: 75,
        mp_current: 15,
        mp_max: 15,
        luck: 45,
        characteristics: JSON.stringify({
          str: 40,
          dex: 60,
          int: 80,
          con: 50,
          app: 45,
          pow: 75,
          siz: 55,
          edu: 85,
          moveRate: 8,
        }),
      },
      {
        id: 'inv-02',
        name: 'Eleanor Price',
        occupation: 'Journalist',
        hp_current: 10,
        hp_max: 12,
        san_current: 58,
        san_max: 70,
        mp_current: 14,
        mp_max: 14,
        luck: 55,
        characteristics: JSON.stringify({
          str: 50,
          dex: 70,
          int: 75,
          con: 60,
          app: 65,
          pow: 70,
          siz: 60,
          edu: 75,
          moveRate: 8,
        }),
      },
      {
        id: 'inv-03',
        name: 'Thomas Reed',
        occupation: 'Professor',
        hp_current: 8,
        hp_max: 10,
        san_current: 45,
        san_max: 60,
        mp_current: 12,
        mp_max: 12,
        luck: 40,
        characteristics: JSON.stringify({
          str: 35,
          dex: 50,
          int: 85,
          con: 45,
          app: 50,
          pow: 60,
          siz: 55,
          edu: 90,
          moveRate: 7,
        }),
      },
    ];

    const seedTx = targetDb.transaction(() => {
      for (const inv of defaultInvestigators) {
        insertInv.run(inv);
      }
    });
    seedTx();
  }

  // 3. Seed inicial de tokens
  const tokenCount = (targetDb.prepare('SELECT COUNT(*) as count FROM board_tokens').get() as { count: number }).count;
  if (tokenCount === 0 && seedStarterContent) {
    const insertToken = targetDb.prepare(`
      INSERT INTO board_tokens (id, investigator_id, x, y)
      VALUES (@id, @investigator_id, @x, @y)
    `);
    insertToken.run({ id: 'token-1', investigator_id: 'inv-01', x: 250, y: 250 });
    insertToken.run({ id: 'token-2', investigator_id: 'inv-02', x: 350, y: 250 });
    insertToken.run({ id: 'token-3', investigator_id: 'inv-03', x: 250, y: 350 });
  }

  // 4. Seed inicial de nota de investigação
  const noteCount = (targetDb.prepare('SELECT COUNT(*) as count FROM investigation_notes').get() as { count: number })
    .count;
  if (noteCount === 0 && seedStarterContent) {
    targetDb
      .prepare(`
      INSERT INTO investigation_notes (id, type, x, y, content, color)
      VALUES (@id, @type, @x, @y, @content, @color)
    `)
      .run({
        id: 'note-1',
        type: 'post-it',
        x: 200,
        y: 150,
        content: 'Investigar o porão da casa Corbitt. O vizinho ouviu arranhões.',
        color: '#2a302c',
      });
  }

  // 5. Seed inicial do Journal (The Haunting)
  const journalCount = (targetDb.prepare('SELECT COUNT(*) as count FROM journal_entries').get() as { count: number })
    .count;
  if (journalCount === 0 && seedStarterContent) {
    const insertJournal = targetDb.prepare(`
      INSERT INTO journal_entries (
        id, scene_id, title, category, content, image_url, file_name, file_type,
        visible_to_players, date, author, metadata, sort_order, created_at, updated_at
      ) VALUES (
        @id, @scene_id, @title, @category, @content, @image_url, @file_name, @file_type,
        @visible_to_players, @date, @author, @metadata, @sort_order, @created_at, @updated_at
      )
    `);

    insertJournal.run({
      id: 'journal-npc-corbitt',
      scene_id: 'scene-corbitt-tactical',
      title: 'Walter Corbitt',
      category: 'npc',
      content:
        'Cadáver ressequido porém consciente atrás da parede de tijolos do porão. Controla a casa mentalmente e comanda a adaga flutuante.',
      image_url: '',
      file_name: '',
      file_type: '',
      visible_to_players: 0,
      date: '1866 – 1925',
      author: 'Feiticeiro Morto-Vivo',
      metadata: JSON.stringify({
        role: 'Antagonista / Feiticeiro',
        hp: 15,
        hpMax: 15,
        sanityLoss: '1 / 1D8',
        combatStats: 'Adaga Flutuante 50% (1D4+2), Garras 40% (1D3)',
        skills: 'Dominação Mental (POD 90), Furtividade 60%, Ocultismo 85%',
        attitude: 'hostile',
      }),
      sort_order: 0,
      created_at: Date.now() - 4000000,
      updated_at: Date.now() - 4000000,
    });

    insertJournal.run({
      id: 'journal-npc-knott',
      scene_id: 'scene-corbitt-blueprint',
      title: 'Stephen Knott',
      category: 'npc',
      content:
        'Proprietário do imóvel na Rua Sheafe. Quer que os investigadores provem que a casa é segura para alugar novamente, omitindo os incidentes anteriores.',
      image_url: '',
      file_name: '',
      file_type: '',
      visible_to_players: 1,
      date: 'Outubro de 1925',
      author: 'Senhorio do Imóvel',
      metadata: JSON.stringify({
        role: 'Contratante / Senhorio',
        hp: 11,
        hpMax: 11,
        sanityLoss: '0 / 0',
        combatStats: 'Briga 30% (1D3)',
        skills: 'Lábia 55%, Contabilidade 60%, Psicologia 35%',
        attitude: 'neutral',
      }),
      sort_order: 1,
      created_at: Date.now() - 3800000,
      updated_at: Date.now() - 3800000,
    });

    insertJournal.run({
      id: 'journal-item-dagger',
      scene_id: 'scene-corbitt-tactical',
      title: 'Adaga Curva Manchada',
      category: 'item',
      content:
        'Uma faca antiga com cabo de osso e lâmina oxidada, animada telecineticamente pela vontade de Walter Corbitt no porão.',
      image_url: '',
      file_name: '',
      file_type: '',
      visible_to_players: 0,
      date: '1866',
      author: 'Porão da Casa Corbitt',
      metadata: JSON.stringify({
        itemType: 'weapon',
        foundLocation: 'Escondida sob tábuas soltas no porão',
        mechanicalEffect: 'Dano 1D4+2 + Dano Extra (ou controlada por Corbitt com 50%)',
      }),
      sort_order: 2,
      created_at: Date.now() - 3700000,
      updated_at: Date.now() - 3700000,
    });

    insertJournal.run({
      id: 'journal-1',
      scene_id: 'scene-corbitt-blueprint',
      title: 'Contrato de Locação da Casa Corbitt',
      category: 'handout',
      content:
        'Eu, Sr. Knott, autorizo os investigadores a examinarem a propriedade na Rua Sheafe, 13, Boston. Os inquilinos anteriores (família Macario) sofreram colapsos nervosos inexplicáveis. Exijo discrição absoluta com a vizinhança.',
      image_url: '',
      file_name: 'contrato_locacao_1925.txt',
      file_type: 'text/plain',
      visible_to_players: 1,
      date: '12 de Setembro de 1925',
      author: 'Sr. Knott (Proprietário)',
      metadata: JSON.stringify({
        itemType: 'document',
        foundLocation: 'Entregue no início da investigação',
      }),
      sort_order: 3,
      created_at: Date.now() - 3600000,
      updated_at: Date.now() - 3600000,
    });

    insertJournal.run({
      id: 'journal-2',
      scene_id: 'scene-arkham-map',
      title: 'Artigo do Boston Globe: Tragédia na Rua Sheafe',
      category: 'newspaper',
      content:
        'Uma tragédia assolou o bairro operário ontem. Um pai de família surtou em acessos de fúria cega, alegando ouvir arranhões incessantes vindos de dentro das paredes de sua residência. A polícia teve de conter a vítima antes que ferisse sua esposa.',
      image_url: '',
      file_name: 'boston_globe_jun1918.txt',
      file_type: 'text/plain',
      visible_to_players: 0,
      date: '18 de Junho de 1918',
      author: 'Boston Globe Archive',
      metadata: JSON.stringify({
        itemType: 'clue',
        foundLocation: 'Redação do Boston Globe',
      }),
      sort_order: 4,
      created_at: Date.now() - 3000000,
      updated_at: Date.now() - 3000000,
    });

    insertJournal.run({
      id: 'journal-3',
      scene_id: 'scene-corbitt-tactical',
      title: 'Testamento & Diário de Walter Corbitt',
      category: 'clue',
      content:
        'Que meus restos mortais descansem na fundação de tijolos da minha adega. Aquele que profanar minha morada sentirá o peso da fome do Vazio. O sangue me sustentará além dos séculos... Liber Ivonis me ensinou que a carne é efêmera, mas a vontade permanece.',
      image_url: '',
      file_name: 'testamento_corbitt.txt',
      file_type: 'text/plain',
      visible_to_players: 0,
      date: '1866',
      author: 'Walter Corbitt',
      metadata: JSON.stringify({
        itemType: 'artifact',
        foundLocation: 'Armário trancado no porão da Mansão Corbitt',
        mechanicalEffect: '+4% Cthulhu Mythos, -1D4 SAN, contém feitiço "Convocar/Atar Carniçal"',
      }),
      sort_order: 5,
      created_at: Date.now() - 2000000,
      updated_at: Date.now() - 2000000,
    });

    insertJournal.run({
      id: 'journal-4',
      scene_id: 'scene-corbitt-blueprint',
      title: 'Esboço da Planta Baixa da Mansão',
      category: 'clue',
      content:
        'Planta indicando fundação irregular no setor nordeste do porão. Espaço de parede dupla não justificado nas especificações originais da alvenaria da década de 1860.',
      image_url: '',
      file_name: 'planta_baixa_1880.png',
      file_type: 'image/png',
      visible_to_players: 0,
      date: '1880',
      author: 'Cartório Municipal de Boston',
      metadata: JSON.stringify({
        itemType: 'clue',
        foundLocation: 'Arquivos do Cartório Municipal',
      }),
      sort_order: 6,
      created_at: Date.now() - 1000000,
      updated_at: Date.now() - 1000000,
    });
  }

  // 6. Seed inicial de usuários
  const userCount = (targetDb.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }).count;
  if (userCount === 0) {
    const insertUser = targetDb.prepare(`
      INSERT INTO users (
        id, username, password_hash, role, assigned_investigator_id, avatar_color, created_at, last_login
      ) VALUES (
        @id, @username, @password_hash, @role, @assigned_investigator_id, @avatar_color, @created_at, @last_login
      )
    `);

    insertUser.run({
      id: 'user-keeper',
      username: 'Guardião',
      password_hash: keeperPasswordHash,
      role: 'keeper',
      assigned_investigator_id: null,
      avatar_color: '#86a68f',
      created_at: Date.now(),
      last_login: Date.now(),
    });

    if (seedStarterContent) {
      insertUser.run({
        id: 'user-tibio',
        username: 'Tíbio Murrigan',
        password_hash: '',
        role: 'player',
        assigned_investigator_id: 'inv-01',
        avatar_color: '#eab308',
        created_at: Date.now(),
        last_login: null,
      });
      insertUser.run({
        id: 'user-eleanor',
        username: 'Eleanor Price',
        password_hash: '',
        role: 'player',
        assigned_investigator_id: 'inv-02',
        avatar_color: '#3b82f6',
        created_at: Date.now(),
        last_login: null,
      });
      insertUser.run({
        id: 'user-thomas',
        username: 'Thomas Reed',
        password_hash: '',
        role: 'player',
        assigned_investigator_id: 'inv-03',
        avatar_color: '#a855f7',
        created_at: Date.now(),
        last_login: null,
      });
    }
  }
};
