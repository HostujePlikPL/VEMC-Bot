require('dotenv').config();

module.exports = {
    TOKEN: process.env.TOKEN,
    CLIENT_ID: process.env.CLIENT_ID,
    GUILD_ID: process.env.GUILD_ID,
    
    // ID kanałów
    CHANNELS: {
        TICKETS: '1161986506496430090', // id kanału od ticketów
        WELCOME: '893156378414284810', // id kanału od powitań
        VERIFICATION: '874685777752240179', // id kanału od weryfikacji
        SUPPORT_INFO: '1456397951642636412', // id kanału z informacjami o wspieraniu (placeholder)
        CONTEST_SUBMISSIONS: '1154849627833630801', // id kanału na zgłoszenia konkursowe (placeholder)
        LEGIT_CHECKS: '1473789178687918100', // id kanału na legit checki (placeholder)
        RECRUITMENT: {
            MEDIA: '1154849627833630801', // id kanału na rekrutację media (placeholder)
            HELPER: '1154849627833630801', // id kanału na rekrutację helper (placeholder)
            MODERATOR: '1154849627833630801', // id kanału na rekrutację moderator (placeholder)
            ADMIN: '1154849627833630801', // id kanału na rekrutację admin (placeholder)
            BUILDER: '1154849627833630801' // id kanału na rekrutację budowniczy (placeholder)
        },
        SUGGESTIONS: '892859241608650774' // id kanału na propozycje (placeholder)
    },
    
    // ID kategorii
    CATEGORIES: {
        TICKETS: '1161966370334982176' //  id kategorii od ticketów (ogólna kategoria)
    },
    
    // ID ról
    ROLES: {
        ADMIN: '1170399620459941949', // Rola administracji - może przejmować tickety i omija automod
        PLAYER: '874691532115030046', // Rola gracz nadawana automatycznie po wejściu
        VERIFIED: '874699076074090496', // Rola zweryfikowany (może być ranga gracz)
        SUPPORTER: '1456398389733232865', // Rola Wspierający
        PROMO: '1456398732399607828' // Rola PROMOCJA
    },
    
    // Ustawienia bota
    BOT: {
        NAME: '.gg/vemcpl',
        STATUS: 'online', // online, idle, dnd, invisible
        ACTIVITY_TYPE: 1, // 0=Playing, 1=Streaming, 2=Listening, 3=Watching, 5=Competing
        FOOTER_TEXT: '© 2026 VEMC.PL',
        SUPPORT_STATUS: '.gg/vemcpl'
    },
    
    // Ustawienia ticketów
    TICKETS: {
        COOLDOWN: 20000, // = 60 sekund
        CATEGORIES: [
            { 
                label: 'Znalazłem błąd', 
                value: 'Znalazłem błąd', 
                emoji: { name: 'plik', id: '1346130150173184010' }, 
                description: 'Jeśli znalazłeś błąd wybierz te kategorię' 
            },
            { 
                label: 'Discord', 
                value: 'Discord', 
                emoji: { name: 'plik', id: '1346130179755479121' }, 
                description: 'Wybierz jeśli masz problem z discordem' 
            },
            { 
                label: 'Chcę otrzymać backupa', 
                value: 'Chcę otrzymać backupa', 
                emoji: { name: 'plik', id: '1346130170565627954' }, 
                description: 'Wybierz jeśli chcesz otrzymać backupa' 
            },
            { 
                label: 'Pytania Ogólne', 
                value: 'Pytania Ogólne', 
                emoji: { name: 'plik', id: '1346130168737038417' }, 
                description: 'Wybierz jeśli masz problem z innym problemem' 
            },
            { 
                label: 'Problem z itemshopem', 
                value: 'Problem z itemshopem', 
                emoji: { name: 'plik', id: '1346130153021112414' }, 
                description: 'Wybierz jeśli masz problem z itemshopem' 
            },
            { 
                label: 'Chcę otrzymać rangę media', 
                value: 'Chcę otrzymać rangę media', 
                emoji: '🎥', 
                description: 'Wybierz jeśli chcesz ubiegać się o rangę MEDIA' 
            },
            { 
                label: 'Zgłoś gracza', 
                value: 'Zgłoś gracza', 
                emoji: '🚫', 
                description: 'Wybierz jeśli chcesz zgłosić gracza' 
            },
            { 
                label: 'Inne', 
                value: 'Inne', 
                emoji: '❓', 
                description: 'Wybierz jeśli masz inny problem' 
            }
        ],
        MANAGEMENT_OPTIONS: [
            { 
                label: 'Zamknij ticket', 
                value: 'close_ticket', 
                emoji: '<:1346130179755479121:1371412002299445348>',
                description: 'Zamyka ticket i usuwa kanał' 
            },
            { 
                label: 'Przejmij ticket', 
                value: 'claim_ticket', 
                emoji: '<:1346130168737038417:1371411852478906501>',
                description: 'Przejmij ticket jako administrator' 
            },
            { 
                label: 'Opuść ticket', 
                value: 'unclaim_ticket', 
                emoji: '<:1346130161002741822:1371411931067449434>',
                description: 'Opuść przejęty ticket' 
            }
        ]
    },
    
    // Ustawienia powitań | "\n" = nowa linijka
    WELCOME: {
        TITLE: 'Cześć, {user}!',
        DESCRIPTION: 'Jesteś `#{memberCount}` osobą na Discordzie `VEMC.PL`! \nMamy nadzieję, że zostaniesz z nami na dłużej! \nBaw się dobrze!',
        COLOR: '#ffff80',
        IMAGE: 'https://i.postimg.cc/T3BNkTbX/powitalnia.png',
        BUTTON_LABEL: 'VEMC.PL - Powitania',
        DM: {
            ENABLED: true,
            TITLE: 'Witaj na VEMC.PL!',
            DESCRIPTION: 'Cieszymy się, że do nas dołączyłeś! Zapoznaj się z kanałem <#874685777752240179> aby otrzymać dostęp do reszty serwera.'
        }
    },
    
    // Giveawaye
    GIVEAWAY: {
        COLOR: '#ffff80',
        EMOJI: '🎉',
        WINNER_COUNT_LIMIT: 10,
        IMAGE: 'https://cdn.discordapp.com/attachments/1154849627833630801/1395091799827283998/baner.png?ex=68792ffc&is=6877de7c&hm=c20c3b508ad44e9d143153536c2617f1904a0d98aec63469308e2b7e0035b903&'
    },

    // System konkursowy
    CONTEST: {
        MAX_ENTRIES: 3,
        COLOR: '#ffff80',
        SURVIVAL: {
            TITLE: 'K O N K U R S',
            DESCRIPTION: '# :money_with_wings: KONKURS SURVIVAL 1.21.4:money_with_wings:\n## Od dnia dzisiejszego pragniemy uroczyście ogłosić wam rozpoczęcie konkursu na ***Najładniejszą działkę***.\n### Chcesz pokazać swoje umiejętności budowlane i wygrać fantastyczne nagrody pieniężne?\n### Ten event jest dla Ciebie! Przeżyj niezwykłą przygodę i stwórz najładniejszą działkę na VEMC.PL - SURVIVAL 1.21.4!, która przyniesie wszystkim przyjemny nastrój!\n### :gift: Zgłoszenia (do 20.01, 20:00)\n### Żeby wziąć udział w evencie MUSISZ się do niego zapisać! Zgłaszać mogą się jedynie właściciele działek. Wystarczy kliknąć przycisk na samym dole i wypełnić potrzebne informacje!\n## Nagrody :money_with_wings:\nNagrody są bardzo interesujące, otrzymają je łącznie 3 Działki!\n# :trophy: Lista nagród za topowe działki:\n## :first_place: 1 Miejsce: 200 zł do ITEMSHOPU lub 30zł (Przelew/Blik) oraz UNIKALNA RANGA NA DC\n## :second_place: 2 Miejsce: 100 zł do ITEMSHOPU lub 20zł (Przelew/Blik) oraz UNIKALNA RANGA NA DC\n##  :third_place: 3 Miejsce: 50 zł do ITEMSHOPU lub 10zł (Przelew/Blik) oraz UNIKALNA RANGA NA DC\n## Wyniki będą opublikowane do niedzieli, 31.01, 18:00!\n### W razie pytań zapraszamy na #「🎫」𝐓𝐢𝐜𝐤𝐞𝐭\nChętnie udzielimy odpowiedzi na pytania!\n### :gift_heart: Organizacja: Zarząd & Administracja VEMC.PL'
        }
    },

    // System wspierania
    SUPPORT_SYSTEM: {
        REQUIRED_STATUS: '.gg/vemcpl',
        CHECK_INTERVAL: 120000, // 1 minuta
        MESSAGES: {
            SUPPORT_STARTED: 'Dziękujemy za ustawienie statusu! Otrzymałeś rangę wspierającego.!',
            SUPPORT_STOPPED: 'Usunąłeś status .gg/vemcpl, twoje rangi wspierającego zostały odebrane.'
        },
        INFO_EMBED: {
            TITLE: 'Wspieraj serwer VEMC.PL!',
            DESCRIPTION: 'Ustaw w swoim statusie lub bio adres IP: `.gg/vemcpl` i otrzymaj unikalne nagrody!\n\n**Nagrody:**\n> 💎 Unikalna ranga <@&1456398389733232865>\n> 💸 Ranga <@&1456398732399607828> dająca **-10% zniżki** w itemshopie\n> 🛠️ Możliwość brania udziału w beta-testach\n\nNagrody are przyznawane automatycznie po wykryciu statusu!',
            COLOR: '#08baed',
            IMAGE: 'https://i.postimg.cc/Tw676QQy/wspieranie.png'
        }
    },
    
    // Ustawienia embedów
    EMBEDS: {
        TICKET_PANEL: {
            TITLE: '**Informacje dotyczące Ticketów**',
            DESCRIPTION: '> Aby **utworzyć** nowy **ticket**, wybierz odpowiednią **kategorię**\n> dotyczącą twojego **problemu**.\n \n> Zabroniony jest spam i bezsensowne tickety. Grozi to **permamentnym banem** na discordzie.',
            COLOR: '#ffff80',
            IMAGE: 'https://i.postimg.cc/9Mh8h11z/tickety.png'
        }
    },
    
    // Ustawienia intents
    INTENTS: [
        'Guilds',
        'GuildMessages', 
        'GuildMembers',
        'GuildPresences',
        'GuildVoiceStates',
        'MessageContent'
    ],
    
    PARTIALS: [
        'Message',
        'Channel',
        'Reaction'
    ],
    
    // Ustawienia automoda
    AUTOMOD: {
        BAD_WORDS: ['pozdrods', 'iuei2ui312', 'dsamdk12jkl312', 'dsamk12j3', 'dsan2d131'],
        BLACKLISTED_WORDS: ['e21jj3jk12312', '3213j21io3ji12', 'd21n3jk21h3j12'],
        ALLOWED_DOMAINS: [
            'discord.com', 
            'youtube.com', 
            'github.com', 
            'tenor.com', 
            'giphy.com',
            'media.discordapp.net', 
            'cdn.discordapp.com'
        ],
        BLOCKED_LINKS: [
            'pornhub.com'
        ]
    },
    
    VERIFICATION: {
        TYPE: 'math',
        MATH: {
            OPERATIONS: ['+', '-'],
            MIN_NUMBER: 1,
            MAX_NUMBER: 15,
            MAX_RESULT: 15
        },
        EMBED: {
            TITLE: 'Weryfikacja',
            DESCRIPTION: 'Wybierz opcję z menu poniżej, aby przejść proces weryfikacji i odblokować pełny dostęp do serwera!',
            COLOR: '#ffff80',
            IMAGE: 'https://i.postimg.cc/Y9HnH88h/weryfikacja.png'
        },
        SELECT_MENU: {
            PLACEHOLDER: '🎫| Wybierz opcję weryfikacji',
            CUSTOM_ID: 'verification_type',
            OPTIONS: [
                {
                    label: 'Rozpocznij weryfikację',
                    value: 'start_verification',
                    emoji: '✅',
                    description: 'Kliknij aby rozpocząć proces weryfikacji'
                }
            ]
        },
        MODAL: {
            TITLE: 'Weryfikacja',
            CUSTOM_ID: 'verificationModal',
            INPUT_LABEL: 'Podaj wynik działania',
            PLACEHOLDER: 'Wpisz odpowiedź...'
        },
        MESSAGES: {
            SUCCESS: 'Pomyślnie zweryfikowano konto!',
            ERROR: 'Niepoprawna odpowiedź!',
            ROLE_ERROR: 'Nie udało się znaleźć roli.',
            ALREADY_VERIFIED: 'Jesteś już zweryfikowany!',
            SENT: 'Wiadomość weryfikacyjna została wysłana.',
            SEND_ERROR: 'Błąd przy wysyłaniu wiadomości:',
            MODAL_ERROR: 'Błąd przy wyświetlaniu formularza:',
            CHANNEL_ERROR: 'Nie znaleziono kanału weryfikacyjnego'
        }
    },
    
    // Ustawienia Propozycji
    SUGGESTION: {
        COLOR: '#ffff80',
        IMAGE: 'https://i.postimg.cc/KYLqwC7m/propozycja.png'
    },
    
    MESSAGES: {
        TICKET_CREATED: '<:1346130159220293705:1371412150974677062> Ticket utworzony! <#{channelId}>',
        TICKET_ERROR: 'Wystąpił błąd podczas tworzenia ticketa.',
        COOLDOWN: 'Musisz poczekać {time} sekund, zanim utworzysz kolejny ticket.',
        EXISTING_TICKET: 'Osiągnąłeś limit 5 otwartych ticketów. Zamknij jeden z nich, zanim utworzysz nowy.',
        NO_PERMISSION: 'Nie masz uprawnień do {action}!',
        CLOSING_TICKET: 'Zamykam ticket za 5 sekund...',
        TICKET_CLAIMED: 'Ticket został przejęty przez <@{userId}>.',
        TICKET_UNCLAIMED: '<@{userId}> opuścił ticketa',
        ROLE_ADDED: 'Rola {roleName} została nadana użytkownika {userTag}'
    },
    
    // Ustawienia logów
    LOGS: {
        BOT_READY: 'Bot zalogowany jako {tag}',
        BOT_ONLINE: 'Bot jest online jako {tag}',
        TICKET_CREATED: 'Ticket utworzony!',
        TICKET_DELETED: 'Stara wiadomość ticketów została usunięta.',
        TICKET_ERROR: 'Błąd w wysyłaniu wiadomości na kanał ticketów:',
        TICKET_SENT: 'Wiadomość z ticketami została wysłana.',
        MESSAGE_DELETED: 'Usunięto wiadomość od {tag} ({id}) | Treść: "{content}"',
        ROLE_ERROR: 'Błąd przy nadawaniu roli:',
        TICKET_CLAIM_ERROR: 'Błąd przy przejmowaniu ticketu:',
        TICKET_UNCLAIM_ERROR: 'Błąd przy odprzejmowaniu ticketu:',
        MESSAGE_DELETE_ERROR: '❌ Błąd przy usuwaniu wiadomości:',
        ROLE_NOT_FOUND: 'Nie znaleziono roli!'
    },

    // Produkty
    PRODUCTS: {
        BOT: {
            TITLE: '🤖 Profesjonalny Bot Discord',
            DESCRIPTION: '# <a:strzalka:1471856137585430568> Chcesz profesjonalnego bota?\n## <:pers2on:1471858268333674599>  ︲Co oferujemy:︲ <:pers2on:1471858268333674599>\n〢Zaawansowane systemy (Ticket, Weryfikacja, Ekonomia)\n︲ <:pers2on:1471858268333674599>  〢Integracje z API i stronami WWW\n︲ <:pers2on:1471858268333674599>  〢Łatwa konfiguracja i panel sterowania\n︲ <:pers2on:1471858268333674599>  〢Hosting 24/7 (opcjonalnie)\n\n## <:money2:1471858290307891242>   ︲Metody Płatności:\n︲<:blik:1471857996748296379>  〢BLIK: 10zł\n︲ <:paypal:1471857976154525881>  〢PayPal: 10zł\n︲ <:paysafecard:1471857896131268700>  〢PaySafeCard: 15zł',
            COLOR: '#5865F2',
            IMAGE: 'https://i.postimg.cc/vZC2PGV5/botdiscord.png'
        },
        WWW: {
            TITLE: '🌐 Profesjonalna Strona WWW',
            DESCRIPTION: '# <a:strzalka:1471856137585430568> Potrzebujesz strony WWW?\n## <:pers2on:1471858268333674599>  ︲Co oferujemy:︲ <:pers2on:1471858268333674599>\n〢Nowoczesny design i responsywność\n︲ <:pers2on:1471858268333674599>  〢Integracja z Itemshopem\n︲ <:pers2on:1471858268333674599>  〢Statystyki graczy online\n︲ <:pers2on:1471858268333674599>  〢Pełna gwarancja bezpieczeństwa SEO\n\n## <:money2:1471858290307891242>   ︲Metody Płatności:\n︲<:blik:1471857996748296379>  〢BLIK: 10zł\n︲ <:paypal:1471857976154525881>  〢PayPal: 10zł\n︲ <:paysafecard:1471857896131268700>  〢PaySafeCard: 15zł',
            COLOR: '#00A2FF',
            IMAGE: 'https://i.postimg.cc/KYLqwC7z/stronawww.png'
        },
        PLUGIN_PACK: {
            TITLE: '📦 Paczka Pluginów',
            DESCRIPTION: '# <a:strzalka:1471856137585430568> Gotowe paczki pluginów!\n## <:pers2on:1471858268333674599>  ︲Co oferujemy:︲ <:pers2on:1471858268333674599>\n〢Survival + Działki, Lobby / Hub\n︲ <:pers2on:1471858268333674599>  〢Autorskie konfiguracje\n︲ <:pers2on:1471858268333674599>  〢Brak błędów w konsoli\n︲ <:pers2on:1471858268333674599>  〢Optymalizacja pod dużą liczbę graczy\n\n## <:money2:1471858290307891242>   ︲Metody Płatności:\n︲<:blik:1471857996748296379>  〢BLIK: 15zł\n︲ <:paypal:1471857976154525881>  〢PayPal: 15zł\n︲ <:paysafecard:1471857896131268700>  〢PaySafeCard: 20zł',
            COLOR: '#2ECC71',
            IMAGE: 'https://i.postimg.cc/FKcW8wy8/paczkapluginow.png'
        },
        STREFAPREMIUM: {
            TITLE: '<a:strzalka:1471856137585430568> Aby uzyskać dostęp do strefy premium - musisz ja kupić!',
            DESCRIPTION: '## <:pers2on:1471858268333674599> ︲Benefity kupna Strefy Premium ︲ <:pers2on:1471858268333674599>\n ︲<:pers2on:1471858268333674599>〢Wczesniejszy dostęp do darmowych pluginów\n︲ <:pers2on:1471858268333674599>  〢Dostęp do strefy klientów (szybka pomoc)\n︲ <:pers2on:1471858268333674599>  〢Autorskie pluginy, mapy, paczki\n︲ <:pers2on:1471858268333674599>  〢Wcześniejszy dostęp do nowości!\n︲ <:pers2on:1471858268333674599>  〢Konkursy tylko dla osób posiadających strefe premium!\n\n## <:money2:1471858290307891242>   ︲Metody Płatności:\n︲<:blik:1471857996748296379>  〢BLIK: 15zł\n︲ <:paypal:1471857976154525881>  〢PayPal: 15zł\n︲ <:paysafecard:1471857896131268700>  〢PaySafeCard: 20zł',
            COLOR: '#ffff80',
            IMAGE: 'https://i.postimg.cc/43tLqjv3/Strefapremium.png'
        }
    },

    // Jak uzyskać dostęp
    ACCESS: {
        TITLE: 'JAK UZYSKAĆ DOSTĘP?',
        DESCRIPTION: '# <a:ZotaKorona:853365370265927691> ``  JAK UZYSKAĆ DOSTĘP?  ``\n> Cześć! Chcesz otrzymać dostęp do naszych darmowych projektów?\n> Musisz wykonać poniższe 5 kroków, aby przejść weryfikację:\n\n<a:strzalka:1471856137585430568> Zasubskrybuj kanał [33mb](https://www.youtube.com/@dominowskiTV)\n<a:strzalka:1471856137585430568> Zaobserwuj [VEMC.PL](https://www.tiktok.com/@vemc.pl) na tiktoku\n<a:strzalka:1471856137585430568> Zostaw like pod najnowszym filmem\n<a:strzalka:1471856137585430568> Zostaw komentarz pod najnowszym filmem (TIKTOK)\n<a:strzalka:1471856137585430568> Wyślij screena (z widoczną datą/godziną) na: <#1471853731900555348>\n\n` · WAŻNE INFORMACJE:`\n• Na nadanie rangi mamy 24h – prosimy o cierpliwość.\n• Pingowanie administracji skutkuje blokadą na 12h.\n• Screen musi być wyraźny i zawierać dowód wykonania kroków.\n\n`` · JAK UZYSKAĆ DOSTĘP?  ``',
        COLOR: '#ffff80',
        IMAGE: 'https://i.postimg.cc/DwRpC7GF/dostep.png'
    },

    // Ustawienia Beta Testów
    BETA_TESTS: {
        COLOR: '#ffff80',
        SUBMISSIONS_CHANNEL: '1154849627833630801', // Kanał gdzie trafiają wnioski (wykorzystuję istniejący konkursowy jako przykład)
        ROLE_ELITA: '1463198935152590939', // Przykładowe ID roli Elita (tutaj wstawiłem ID admina z configu jako placeholder)
        BOXPVP: {
            TITLE: 'BETA TESTY - BOXPVP',
            DESCRIPTION: '### Zapisz się na beta testy nowego trybu BOXPVP!\n\n**Nagrody:**\n> 💎 Ranga **ELITA** na całą edycję po zakończeniu beta testów!\n\nKliknij przycisk poniżej, aby złożyć wniosek o udział w beta testach.',
            IMAGE: 'https://cdn.discordapp.com/attachments/1154849627833630801/1395091799827283998/baner.png'
        }
    },
    
    // Ustawienia Legit Check
    LEGIT_CHECK: {
        COLOR: '#ffff80',
        TITLE: 'L E G I T  C H E C K',
        EMOJI: '<a:Tak:853365665489223690>',
        IMAGE: 'https://i.postimg.cc/Gm6gMbDn/legitcheck.png'
    },

    // Ustawienia Rekrutacji
    RECRUITMENT: {
        COLOR: '#ffff80',
        EMBED: {
            TITLE: 'Rekrutacja na rangi',
            DESCRIPTION: 'Wybierz rangę, na którą chcesz złożyć podanie, wybierając opcję z menu poniżej.',
            IMAGE: 'https://i.postimg.cc/43tLqjvJ/rekrutacja.png'
        },
        RANKS: {
            MEDIA: {
                label: 'Media',
                value: 'recruit_media',
                emoji: '🎥',
                questions: [
                    { id: 'mc_nick', label: 'Nick z Minecraft', placeholder: 'Twój nick...', style: 'Short' },
                    { id: 'platform', label: 'Platforma i link do kanału', placeholder: 'YouTube/TikTok + link...', style: 'Paragraph' }
                ]
            },
            HELPER: {
                label: 'Pomocnik',
                value: 'recruit_helper',
                emoji: '🛡️',
                questions: [
                    { id: 'mc_nick', label: 'Nick z Minecraft', placeholder: 'Twój nick...', style: 'Short' },
                    { id: 'age', label: 'Wiek', placeholder: 'Ile masz lat...', style: 'Short' },
                    { id: 'experience', label: 'Czy byłeś kiedyś w administracji?', placeholder: 'Twoje doświadczenie...', style: 'Paragraph' },
                    { id: 'about', label: 'Coś o sobie', placeholder: 'Napisz kilka zdań o sobie...', style: 'Paragraph' }
                ]
            },
            MODERATOR: {
                label: 'Moderator',
                value: 'recruit_moderator',
                emoji: '🛠️',
                questions: [
                    { id: 'mc_nick', label: 'Nick z Minecraft', placeholder: 'Twój nick...', style: 'Short' },
                    { id: 'age', label: 'Wiek', placeholder: 'Ile masz lat...', style: 'Short' },
                    { id: 'experience', label: 'Twoje doświadczenie', placeholder: 'Gdzie wcześniej moderowałeś...', style: 'Paragraph' },
                    { id: 'why_us', label: 'Dlaczego my?', placeholder: 'Dlaczego chcesz do nas dołączyć...', style: 'Paragraph' }
                ]
            },
            ADMIN: {
                label: 'Administrator',
                value: 'recruit_administrator',
                emoji: '👑',
                questions: [
                    { id: 'mc_nick', label: 'Nick z Minecraft', placeholder: 'Twój nick...', style: 'Short' },
                    { id: 'age', label: 'Wiek', placeholder: 'Ile masz lat...', style: 'Short' },
                    { id: 'experience', label: 'Doświadczenie w administracji', placeholder: 'Opisz swoje doświadczenie...', style: 'Paragraph' },
                    { id: 'time', label: 'Ile czasu możesz poświęcić?', placeholder: 'Dziennie/Tygodniowo...', style: 'Short' }
                ]
            },
            BUILDER: {
                label: 'Budowniczy',
                value: 'recruit_builder',
                emoji: '🏗️',
                questions: [
                    { id: 'mc_nick', label: 'Nick z Minecraft', placeholder: 'Twój nick...', style: 'Short' },
                    { id: 'portfolio', label: 'Link do portfolio / Zdjęcia budowli', placeholder: 'Link do imgur/dc...', style: 'Paragraph' },
                    { id: 'style', label: 'W jakim stylu budujesz?', placeholder: 'np. Medieval, Modern...', style: 'Short' }
                ]
            }
        }
    },

    // Ustawienia Głosowania
    VOTING: {
        COLOR: '#ffff80',
        TITLE: '📊 GŁOSOWANIE NA NAJŁADNIEJSZĄ DZIAŁKĘ',
        EMOJI1: '1️⃣',
        EMOJI2: '2️⃣',
        WINNER_EMOJI: '🏆',
        VS_IMAGE: 'https://i.postimg.cc/wj2bBf4h/baner.png', // Placeholder, user can change
        ROUND_DURATION: 93600000 // 26 godzin (26 * 60 * 60 * 1000)
    }
};
