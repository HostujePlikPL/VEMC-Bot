const {
    Client,
    GatewayIntentBits,
    Partials,
    ActionRowBuilder,
    EmbedBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ButtonBuilder,
    SlashCommandBuilder,
    Events,
    ButtonStyle,
    ChannelType,
    InteractionType,
    REST,
    Routes,
    StringSelectMenuBuilder,
    InteractionResponseType,
    PermissionFlagsBits
} = require('discord.js');

const config = require('./config.js');
const fs = require('fs');
const path = require('path');

const giveawaysPath = path.join(__dirname, 'giveaways.json');
const supportersPath = path.join(__dirname, 'supporters.json');
const contestPath = path.join(__dirname, 'contest.json');
const suggestionsPath = path.join(__dirname, 'suggestions.json');
const votesPath = path.join(__dirname, 'votes.json');

if (!fs.existsSync(giveawaysPath)) fs.writeFileSync(giveawaysPath, JSON.stringify([]));
if (!fs.existsSync(supportersPath)) fs.writeFileSync(supportersPath, JSON.stringify({}));
if (!fs.existsSync(contestPath)) fs.writeFileSync(contestPath, JSON.stringify({}));
if (!fs.existsSync(suggestionsPath)) fs.writeFileSync(suggestionsPath, JSON.stringify({}));
if (!fs.existsSync(votesPath)) fs.writeFileSync(votesPath, JSON.stringify({ current: null, participants: [], winners: [] }));

let giveaways = JSON.parse(fs.readFileSync(giveawaysPath));
let supporters = JSON.parse(fs.readFileSync(supportersPath));
let contest = JSON.parse(fs.readFileSync(contestPath));
let suggestions = JSON.parse(fs.readFileSync(suggestionsPath));
let votingData = JSON.parse(fs.readFileSync(votesPath));

function saveGiveaways() {
    fs.writeFileSync(giveawaysPath, JSON.stringify(giveaways, null, 2));
}

function saveSupporters() {
    fs.writeFileSync(supportersPath, JSON.stringify(supporters, null, 2));
}

function saveContest() {
    fs.writeFileSync(contestPath, JSON.stringify(contest, null, 2));
}

function saveSuggestions() {
    fs.writeFileSync(suggestionsPath, JSON.stringify(suggestions, null, 2));
}

function saveVotes() {
    fs.writeFileSync(votesPath, JSON.stringify(votingData, null, 2));
}

async function startNewRound(channel, p1, p2) {
    const endAt = Date.now() + config.VOTING.ROUND_DURATION;
    
    votingData.current = {
        opt1: { name: p1.nick, image: p1.zdjecie, userId: p1.userId, votes: [] },
        opt2: { name: p2.nick, image: p2.zdjecie, userId: p2.userId, votes: [] },
        channelId: channel.id,
        endAt: endAt
    };

    const embed1 = new EmbedBuilder()
        .setColor(config.VOTING.COLOR)
        .setTitle(`${config.VOTING.EMOJI1} ${p1.nick}`)
        .setImage(p1.zdjecie)
        .setFooter({ text: 'Opcja 1' });

    const embed2 = new EmbedBuilder()
        .setColor(config.VOTING.COLOR)
        .setTitle(`${config.VOTING.EMOJI2} ${p2.nick}`)
        .setImage(p2.zdjecie)
        .setFooter({ text: 'Opcja 2' });

    const mainEmbed = new EmbedBuilder()
        .setColor(config.VOTING.COLOR)
        .setTitle(config.VOTING.TITLE)
        .setDescription(`Rozpoczynamy nową turę głosowania!\n\n**${config.VOTING.EMOJI1} ${p1.nick}**\nVS\n**${config.VOTING.EMOJI2} ${p2.nick}**\n\nKoniec tury: <t:${Math.floor(endAt / 1000)}:R> (<t:${Math.floor(endAt / 1000)}:T>)\nOddaj swój głos za pomocą przycisków poniżej!`)
        .setImage(config.VOTING.VS_IMAGE)
        .setFooter({ text: config.BOT.FOOTER_TEXT });

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('vote_opt1')
            .setLabel('0%')
            .setEmoji(config.VOTING.EMOJI1)
            .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId('vote_opt2')
            .setLabel('0%')
            .setEmoji(config.VOTING.EMOJI2)
            .setStyle(ButtonStyle.Secondary)
    );

    const msg = await channel.send({ embeds: [mainEmbed, embed1, embed2], components: [row] });
    votingData.current.messageId = msg.id;
    saveVotes();
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildMembers
    ],
    partials: [
        Partials.Message,
        Partials.Channel,
        Partials.Reaction
    ]
});

if (!config.TOKEN) {
    console.error('Token bota nie został ustawiony! Sprawdź konfigurację.');
    process.exit(1);
}

const tempChannels = new Set();
const cooldowns = new Map();


function parseTime(timeStr) {
    const regex = /^(\d+)([smhd])$/;
    const match = timeStr.match(regex);
    if (!match) return null;
    const value = parseInt(match[1]);
    const unit = match[2];
    switch (unit) {
        case 's': return value * 1000;
        case 'm': return value * 60 * 1000;
        case 'h': return value * 60 * 60 * 1000;
        case 'd': return value * 24 * 60 * 60 * 1000;
        default: return null;
    }
}

function formatDateTime(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}.${month}.${year} ${hours}:${minutes}`;
}

function formatDiscordTime(date) {
    return `<t:${Math.floor(date.getTime() / 1000)}:R>`;
}

// ========== SYSTEM TICKETÓW ========== //

async function endVotingRound(channel) {
    if (!votingData.current) return;

    const { opt1, opt2 } = votingData.current;
    let winner;
    if (opt1.votes.length > opt2.votes.length) winner = opt1;
    else if (opt2.votes.length > opt1.votes.length) winner = opt2;
    else winner = null;

    const resultEmbed = new EmbedBuilder()
        .setColor(config.VOTING.COLOR)
        .setTitle('🏁 KONIEC TURY GŁOSOWANIA')
        .setDescription(winner 
            ? `Zwycięzcą tury zostaje: **${winner.name}**! ${config.VOTING.WINNER_EMOJI}\nWynik: \`${opt1.votes.length}\` vs \`${opt2.votes.length}\``
            : `Tura zakończona remisem! \`${opt1.votes.length}\` vs \`${opt2.votes.length}\``)
        .setFooter({ text: config.BOT.FOOTER_TEXT });

    if (winner) {
        const existing = votingData.winners.find(w => w.name === winner.name);
        if (existing) existing.wins++;
        else votingData.winners.push({ name: winner.name, wins: 1, image: winner.image, userId: winner.userId });
    }

    const nextWinner = winner ? { nick: winner.name, zdjecie: winner.image, userId: winner.userId } : null;
    votingData.current = null;
    saveVotes();

    await channel.send({ embeds: [resultEmbed] });

    // Automatyczne rozpoczęcie kolejnej tury jeśli są kandydaci
    if (nextWinner && votingData.participants.length > 0) {
        const pNext = votingData.participants.shift();
        saveVotes();
        await startNewRound(channel, nextWinner, pNext);
    } else if (votingData.participants.length >= 2) {
        const p1 = votingData.participants.shift();
        const p2 = votingData.participants.shift();
        saveVotes();
        await startNewRound(channel, p1, p2);
    }
}

client.once('ready', async () => {
    console.log(config.LOGS.BOT_READY.replace('{tag}', client.user.tag));
    
    client.user.setPresence({
        activities: [{ name: config.BOT.NAME, type: config.BOT.ACTIVITY_TYPE }],
        status: config.BOT.STATUS,
    });
    console.log(`✅ Bot działa jako ${client.user.tag}`);

    // Interwał dla giveawayów i wspierających
    setInterval(async () => {
        const now = Date.now();

        // Sprawdzanie głosowania
        if (votingData.current && votingData.current.endAt <= now) {
            const channel = client.channels.cache.get(votingData.current.channelId);
            if (channel) await endVotingRound(channel);
        }

        // Sprawdzanie giveawayów
        for (const giveaway of giveaways) {
            if (!giveaway.ended && giveaway.endAt <= now) {
                giveaway.ended = true;
                saveGiveaways();

                const guild = client.guilds.cache.get(giveaway.guildId);
                if (!guild) continue;
                const channel = guild.channels.cache.get(giveaway.channelId);
                if (!channel) continue;

                let winners = [];
                if (giveaway.participants.length > 0) {
                    const shuffled = giveaway.participants.sort(() => 0.5 - Math.random());
                    winners = shuffled.slice(0, giveaway.winners);
                }

                const winnerText = winners.length > 0 ? winners.map(id => `<@${id}>`).join(', ') : 'Brak zwycięzców (nikt nie dołączył)';
                
                const embed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle(`${config.GIVEAWAY.EMOJI} GIVEAWAY ZAKOŃCZONY ${config.GIVEAWAY.EMOJI}`)
                    .setDescription(`**Nagroda:** ${giveaway.prize}\n**Zwycięzcy:** ${winnerText}`)
                    .setFooter({ text: config.BOT.FOOTER_TEXT });

                channel.send({ content: `Gratulacje ${winnerText}! Wygrałeś **${giveaway.prize}**!`, embeds: [embed] });
                
                // Edytuj wiadomość giveawayu
                try {
                    const msg = await channel.messages.fetch(giveaway.messageId);
                    if (msg) {
                        const finishedEmbed = EmbedBuilder.from(msg.embeds[0])
                            .setColor('#36393f')
                            .setDescription(`**Nagroda:** ${giveaway.prize}\n**Zwycięzcy:** ${winnerText}\n**Status:** Zakończony`);
                        await msg.edit({ embeds: [finishedEmbed], components: [] });
                    }
                } catch (e) {}
            }
        }

        // Sprawdzanie wspierających
        const guild = client.guilds.cache.get(config.GUILD_ID);
        if (guild) {
            await guild.members.fetch();
            for (const [id, member] of guild.members.cache) {
                if (member.user.bot) continue;

                // Inicjalizacja danych jeśli nie istnieją
                if (!supporters[member.id]) {
                    supporters[member.id] = { duration: 0, lastCheck: now, isSupporting: false };
                }

                const data = supporters[member.id];

                // Jeśli użytkownik jest offline/niewidoczny, nie zmieniaj jego statusu ani ról, nie licz czasu
                if (!member.presence) {
                    if (data.isSupporting) {
                        data.lastCheck = now;
                    }
                    continue;
                }

                const customStatus = member.presence.activities.find(a => a.type === 4);
                const hasStatus = customStatus && customStatus.state && customStatus.state.includes(config.SUPPORT_SYSTEM.REQUIRED_STATUS);

                const supporterRole = guild.roles.cache.get(config.ROLES.SUPPORTER);
                const promoRole = guild.roles.cache.get(config.ROLES.PROMO);

                if (hasStatus) {
                    // Ma status
                    if (!data.isSupporting) {
                        data.isSupporting = true;
                        data.lastCheck = now;
                        if (supporterRole) await member.roles.add(supporterRole).catch(() => {});
                        if (promoRole) await member.roles.add(promoRole).catch(() => {});
                        
                        const embed = new EmbedBuilder()
                            .setColor(config.SUPPORT_SYSTEM.INFO_EMBED.COLOR)
                            .setTitle('System Wspierania')
                            .setDescription(config.SUPPORT_SYSTEM.MESSAGES.SUPPORT_STARTED)
                            .setImage(config.SUPPORT_SYSTEM.INFO_EMBED.IMAGE)
                            .setFooter({ text: config.BOT.FOOTER_TEXT });
                        member.send({ embeds: [embed] }).catch(() => {});
                    } else {
                        const diff = now - data.lastCheck;
                        data.duration += diff;
                        data.lastCheck = now;
                    }
                } else {
                    // Nie ma statusu
                    if (data.isSupporting) {
                        data.isSupporting = false;
                        if (supporterRole) await member.roles.remove(supporterRole).catch(() => {});
                        if (promoRole) await member.roles.remove(promoRole).catch(() => {});
                        
                        const embed = new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle('System Wspierania')
                            .setDescription(config.SUPPORT_SYSTEM.MESSAGES.SUPPORT_STOPPED)
                            .setImage(config.SUPPORT_SYSTEM.INFO_EMBED.IMAGE)
                            .setFooter({ text: config.BOT.FOOTER_TEXT });
                        member.send({ embeds: [embed] }).catch(() => {});
                    }
                }
            }
            saveSupporters();

            // Aktualizacja wiadomości o wspieraniu i topki
            try {
                const infoChannel = client.channels.cache.get(config.CHANNELS.SUPPORT_INFO);
                if (infoChannel) {
                    const sortedSupporters = Object.entries(supporters)
                        .sort(([, a], [, b]) => b.duration - a.duration)
                        .slice(0, 5);

                    const topList = sortedSupporters.length > 0 
                        ? sortedSupporters.map(([userId, data], index) => {
                            const days = Math.floor(data.duration / (1000 * 60 * 60 * 24));
                            const hours = Math.floor((data.duration % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                            return `**${index + 1}.** <@${userId}> — \`${days}d ${hours}h\``;
                        }).join('\n')
                        : '*Brak danych o wspierających*';

                    const embed = new EmbedBuilder()
                        .setColor(config.SUPPORT_SYSTEM.INFO_EMBED.COLOR)
                        .setTitle(config.SUPPORT_SYSTEM.INFO_EMBED.TITLE)
                        .setDescription(`${config.SUPPORT_SYSTEM.INFO_EMBED.DESCRIPTION}\n\n🏆 **Top 5 Wspierających:**\n${topList}\n\n*Ostatnia aktualizacja: <t:${Math.floor(Date.now() / 1000)}:R>*`)
                        .setImage(config.SUPPORT_SYSTEM.INFO_EMBED.IMAGE)
                        .setFooter({ text: config.BOT.FOOTER_TEXT });

                    const messages = await infoChannel.messages.fetch({ limit: 10 });
                    const oldMsg = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0 && m.embeds[0].title === config.SUPPORT_SYSTEM.INFO_EMBED.TITLE);

                    if (oldMsg) {
                        await oldMsg.edit({ embeds: [embed] });
                    } else {
                        await infoChannel.send({ embeds: [embed] });
                    }
                }
            } catch (error) {
                console.error('Błąd podczas aktualizacji info o wspieraniu:', error);
            }
        }
    }, config.SUPPORT_SYSTEM.CHECK_INTERVAL);

    // Rejestracja komend slash
    const commands = [
        new SlashCommandBuilder()
            .setName('giveaway')
            .setDescription('Zarządzanie giveawayami')
            .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
            .addSubcommand(sub =>
                sub.setName('start')
                    .setDescription('Rozpocznij nowy giveaway')
                    .addStringOption(opt => opt.setName('nagroda').setDescription('Co jest do wygrania?').setRequired(true))
                    .addStringOption(opt => opt.setName('czas').setDescription('Czas trwania (np. 1h, 1d, 30m)').setRequired(true))
                    .addIntegerOption(opt => opt.setName('wygrani').setDescription('Liczba zwycięzców').setRequired(true))
            ),
        new SlashCommandBuilder()
            .setName('top')
            .setDescription('Zobacz top 5 wspierających serwer'),
        new SlashCommandBuilder()
            .setName('konkurs')
            .setDescription('Zarządzanie konkursami')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .addSubcommand(sub =>
                sub.setName('send')
                    .setDescription('Wyślij panel konkursowy')
                    .addStringOption(opt => 
                        opt.setName('typ')
                            .setDescription('Typ konkursu')
                            .setRequired(true)
                            .addChoices({ name: 'Survival', value: 'sv' })
                    )
            ),
        new SlashCommandBuilder()
            .setName('wyslij')
            .setDescription('Wysyła ofertę produktów')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .addSubcommand(sub =>
                sub.setName('produkty')
                    .setDescription('Wybierz produkt do wysłania')
                    .addStringOption(opt =>
                        opt.setName('typ')
                            .setDescription('Typ produktu')
                            .setRequired(true)
                            .addChoices(
                                { name: 'Bot Discord', value: 'botd' },
                                { name: 'Strona WWW', value: 'www' },
                                { name: 'Paczka Pluginów', value: 'paczkapl' },
                                { name: 'Strefa Premium', value: 'strefapremium' }
                            )
                    )
            )
            .addSubcommand(sub =>
                sub.setName('dostep')
                    .setDescription('Wyślij panel "Jak uzyskać dostęp"')
            ),
        new SlashCommandBuilder()
            .setName('betatesty')
            .setDescription('Zarządzanie beta testami')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .addSubcommand(sub =>
                sub.setName('wyslij')
                    .setDescription('Wyślij panel beta testów')
                    .addStringOption(opt =>
                        opt.setName('typ')
                            .setDescription('Typ beta testów')
                            .setRequired(true)
                            .addChoices({ name: 'BoxPVP', value: 'boxpvp' })
                    )
            ),
        new SlashCommandBuilder()
            .setName('rekrutacja')
            .setDescription('Zarządzanie rekrutacją')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .addSubcommand(sub =>
                sub.setName('wyslij')
                    .setDescription('Wyślij panel rekrutacyjny')
            ),
        new SlashCommandBuilder()
            .setName('wystaw-legitke')
            .setDescription('Wystaw legitkę dla użytkownika (Format: @użytkownik produkt kwota metoda)')
            .addStringOption(opt => opt.setName('dane').setDescription('Wpisz: @użytkownik produkt kwota metoda').setRequired(true)),
        new SlashCommandBuilder()
            .setName('stworz-glosowanie')
            .setDescription('Otwiera formularz tworzenia nowego głosowania 1vs1')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
        new SlashCommandBuilder()
            .setName('podgladglosowania')
            .setDescription('Pokazuje podgląd aktualnego głosowania'),
        new SlashCommandBuilder()
            .setName('dodaj-do-glosowania')
            .setDescription('Dodaj działkę do listy uczestników konkursu')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .addStringOption(opt => opt.setName('nick').setDescription('Nick właściciela działki').setRequired(true))
            .addStringOption(opt => opt.setName('zdjecie').setDescription('Link do zdjęcia działki').setRequired(true))
            .addUserOption(opt => opt.setName('uzytkownik').setDescription('Oznacz użytkownika (ping)').setRequired(true)),
        new SlashCommandBuilder()
            .setName('zakoncz-glosowanie')
            .setDescription('Zakończ aktualne głosowanie lub cały konkurs')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .addStringOption(opt => 
                opt.setName('akcja')
                    .setDescription('Co chcesz zrobić?')
                    .setRequired(true)
                    .addChoices(
                        { name: 'Zakończ obecną turę', value: 'end_round' },
                        { name: 'Wyłoń 3 zwycięzców', value: 'end_contest' }
                    )
            ),
        new SlashCommandBuilder()
            .setName('kandydaci')
            .setDescription('Zarządzanie kandydatami i głosowaniem')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .addSubcommand(sub => sub.setName('lista').setDescription('Pokaż listę kandydatów'))
            .addSubcommand(sub => sub.setName('usun').setDescription('Usuń kandydata z listy').addIntegerOption(opt => opt.setName('id').setDescription('ID kandydata z listy').setRequired(true)))
            .addSubcommand(sub => sub.setName('start').setDescription('Rozpocznij nową turę głosowania (Winner vs Następny)'))
            .addSubcommand(sub => sub.setName('stop').setDescription('Wymuś koniec obecnej tury'))
    ].map(command => command.toJSON());

    const rest = new REST({ version: '10' }).setToken(config.TOKEN);

    try {
        console.log('Rozpoczynanie odświeżania komend slash...');
        await rest.put(
            Routes.applicationGuildCommands(config.CLIENT_ID, config.GUILD_ID),
            { body: commands },
        );
        console.log('Pomyślnie zarejestrowano komendy slash.');
    } catch (error) {
        console.error('Błąd podczas rejestrowania komend slash:', error);
    }

    // System Ticketów
    try {
        const ticketsChannel = await client.channels.fetch(config.CHANNELS.TICKETS);
        if (ticketsChannel) {
            const ticketMenu = new StringSelectMenuBuilder()
                .setCustomId('ticket_category')
                .setPlaceholder('🎫| Wybierz odpowiednią kategorię ticketa')
                .addOptions(config.TICKETS.CATEGORIES);

            const ticketRow = new ActionRowBuilder().addComponents(ticketMenu);

            const ticketEmbed = new EmbedBuilder()
                .setColor(config.EMBEDS.TICKET_PANEL.COLOR)
                .setTitle(config.EMBEDS.TICKET_PANEL.TITLE)
                .setDescription(config.EMBEDS.TICKET_PANEL.DESCRIPTION)
                .setImage(config.EMBEDS.TICKET_PANEL.IMAGE)
                .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` });

            const messages = await ticketsChannel.messages.fetch({ limit: 50 });
            const oldTicketMessage = messages.find(msg => 
                msg.author.id === client.user.id &&
                msg.embeds.length > 0 &&
                msg.embeds[0].title === config.EMBEDS.TICKET_PANEL.TITLE
            );

            if (oldTicketMessage) {
                await oldTicketMessage.edit({ embeds: [ticketEmbed], components: [ticketRow] });
                console.log('Zaktualizowano istniejący panel ticketów.');
            } else {
                await ticketsChannel.send({ embeds: [ticketEmbed], components: [ticketRow] });
                console.log(config.LOGS.TICKET_SENT);
            }
        }
    } catch (error) {
        console.error(config.LOGS.TICKET_ERROR, error);
    }

    // Weryfikacja
    try {
        const verificationChannel = await client.channels.fetch(config.CHANNELS.VERIFICATION);
        if (verificationChannel) {
            const messages = await verificationChannel.messages.fetch({ limit: 50 });
            const oldVerificationMessage = messages.find(msg => 
                msg.author.id === client.user.id &&
                msg.embeds.length > 0 &&
                msg.embeds[0].title === config.VERIFICATION.EMBED.TITLE
            );

            if (oldVerificationMessage) {
                const embed = new EmbedBuilder()
                    .setColor(config.VERIFICATION.EMBED.COLOR)
                    .setTitle(config.VERIFICATION.EMBED.TITLE)
                    .setDescription(config.VERIFICATION.EMBED.DESCRIPTION)
                    .setImage(config.VERIFICATION.EMBED.IMAGE)
                    .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` });

                const row = new ActionRowBuilder().addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId(config.VERIFICATION.SELECT_MENU.CUSTOM_ID)
                        .setPlaceholder(config.VERIFICATION.SELECT_MENU.PLACEHOLDER)
                        .addOptions(config.VERIFICATION.SELECT_MENU.OPTIONS)
                );

                await oldVerificationMessage.edit({ embeds: [embed], components: [row] });
                console.log('Zaktualizowano istniejącą wiadomość weryfikacyjną.');
            } else {
                await sendVerificationMessage();
            }
        }
    } catch (error) {
        console.error('Błąd przy wysyłaniu/edycji wiadomości weryfikacyjnej:', error);
    }
});


client.on('interactionCreate', async (interaction) => {
    if (interaction.isChatInputCommand()) {
        if (interaction.commandName === 'giveaway') {
            if (interaction.options.getSubcommand() === 'start') {
                const prize = interaction.options.getString('nagroda');
                const timeInput = interaction.options.getString('czas');
                const winners = interaction.options.getInteger('wygrani');
                const duration = parseTime(timeInput);

                if (!duration) return interaction.reply({ content: 'Niepoprawny format czasu (np. 1h, 30m, 1d).', flags: [1 << 6] });
                if (winners < 1 || winners > config.GIVEAWAY.WINNER_COUNT_LIMIT) return interaction.reply({ content: `Liczba zwycięzców musi być pomiędzy 1 a ${config.GIVEAWAY.WINNER_COUNT_LIMIT}.`, flags: [1 << 6] });

                const endAt = Date.now() + duration;
                const embed = new EmbedBuilder()
                    .setColor(config.GIVEAWAY.COLOR)
                    .setTitle(`${config.GIVEAWAY.EMOJI} GIVEAWAY ${config.GIVEAWAY.EMOJI}`)
                    .setDescription(`**Nagroda:** ${prize}\n**Zwycięzcy:** ${winners}\n**Koniec:** <t:${Math.floor(endAt / 1000)}:R> (<t:${Math.floor(endAt / 1000)}:f>)\n**Organizator:** ${interaction.user}`)
                    .setImage(config.GIVEAWAY.IMAGE)
                    .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` });

                const button = new ButtonBuilder()
                    .setCustomId('giveaway_join')
                    .setLabel('Dołącz')
                    .setEmoji(config.GIVEAWAY.EMOJI)
                    .setStyle(ButtonStyle.Primary);

                const row = new ActionRowBuilder().addComponents(button);

                const message = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });

                giveaways.push({
                    messageId: message.id,
                    channelId: interaction.channel.id,
                    guildId: interaction.guild.id,
                    prize: prize,
                    winners: winners,
                    endAt: endAt,
                    participants: [],
                    ended: false
                });
                saveGiveaways();
            }
        }

        if (interaction.commandName === 'top') {
            const sortedSupporters = Object.entries(supporters)
                .sort(([, a], [, b]) => b.duration - a.duration)
                .slice(0, 5);

            if (sortedSupporters.length === 0) {
                return interaction.reply({ content: 'Brak danych o wspierających.', flags: [1 << 6] });
            }

            const embed = new EmbedBuilder()
                .setColor(config.WELCOME.COLOR)
                .setTitle('🏆 Top 5 Wspierających')
                .setDescription(sortedSupporters.map(([userId, data], index) => {
                    const days = Math.floor(data.duration / (1000 * 60 * 60 * 24));
                    const hours = Math.floor((data.duration % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                    return `${index + 1}. <@${userId}> - \`${days}d ${hours}h\``;
                }).join('\n'))
                .setFooter({ text: config.BOT.FOOTER_TEXT });

            return interaction.reply({ embeds: [embed] });
        }

        if (interaction.commandName === 'konkurs') {
            const subcommand = interaction.options.getSubcommand();
            if (subcommand === 'send') {
                const type = interaction.options.getString('typ');
                if (type === 'sv') {
                    const embed = new EmbedBuilder()
                        .setColor(config.CONTEST.COLOR)
                        .setTitle(config.CONTEST.SURVIVAL.TITLE.replace('# ', ''))
                        .setDescription(config.CONTEST.SURVIVAL.DESCRIPTION)
                        .setFooter({ text: config.BOT.FOOTER_TEXT });

                    const button = new ButtonBuilder()
                        .setCustomId('contest_join_sv')
                        .setLabel('Zgłoś się')
                        .setEmoji('🎁')
                        .setStyle(ButtonStyle.Success);

                    const row = new ActionRowBuilder().addComponents(button);

                    await interaction.channel.send({ embeds: [embed], components: [row] });
                    return interaction.reply({ content: 'Panel konkursowy został wysłany.', flags: [1 << 6] });
                }
            }
        }

        if (interaction.commandName === 'wyslij') {
            const subcommand = interaction.options.getSubcommand();
            if (subcommand === 'produkty') {
                const type = interaction.options.getString('typ');
                let product;
                let customId;

                if (type === 'botd') {
                    product = config.PRODUCTS.BOT;
                    customId = 'order_bot';
                } else if (type === 'www') {
                    product = config.PRODUCTS.WWW;
                    customId = 'order_www';
                } else if (type === 'paczkapl') {
                    product = config.PRODUCTS.PLUGIN_PACK;
                    customId = 'order_plugins';
                } else if (type === 'strefapremium') {
                    product = config.PRODUCTS.STREFAPREMIUM;
                    customId = 'order_premium';
                }

                if (!product) return interaction.reply({ content: 'Nieznany typ produktu.', flags: [1 << 6] });

                const embed = new EmbedBuilder()
                    .setColor(product.COLOR)
                    .setTitle(product.TITLE)
                    .setDescription(product.DESCRIPTION)
                    .setImage(product.IMAGE)
                    .setFooter({ text: `© 2026 VEMC.PL • Twój pomysł nasza realizacja!` });

                const button = new ButtonBuilder()
                    .setCustomId(customId)
                    .setLabel('Złóż zamówienie')
                    .setEmoji('🛒')
                    .setStyle(ButtonStyle.Success);

                const row = new ActionRowBuilder().addComponents(button);

                await interaction.channel.send({ embeds: [embed], components: [row] });
                return interaction.reply({ content: 'Oferta została wysłana.', flags: [1 << 6] });
            } else if (subcommand === 'dostep') {
                const embed = new EmbedBuilder()
                    .setColor(config.ACCESS.COLOR)
                    .setTitle(config.ACCESS.TITLE)
                    .setDescription(config.ACCESS.DESCRIPTION)
                    .setImage(config.ACCESS.IMAGE)
                    .setFooter({ text: `© 2026 VEMC.PL • Twój pomysł nasza realizacja!` });

                await interaction.channel.send({ embeds: [embed] });
                return interaction.reply({ content: 'Panel "Jak uzyskać dostęp" został wysłany.', flags: [1 << 6] });
            }
        }

        if (interaction.commandName === 'betatesty') {
            if (interaction.options.getSubcommand() === 'wyslij') {
                const type = interaction.options.getString('typ');
                if (type === 'boxpvp') {
                    const embed = new EmbedBuilder()
                        .setColor(config.BETA_TESTS.COLOR)
                        .setTitle(config.BETA_TESTS.BOXPVP.TITLE)
                        .setDescription(config.BETA_TESTS.BOXPVP.DESCRIPTION)
                        .setImage(config.BETA_TESTS.BOXPVP.IMAGE)
                        .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` });

                    const button = new ButtonBuilder()
                        .setCustomId('beta_test_apply')
                        .setLabel('Złóż wniosek')
                        .setEmoji('📝')
                        .setStyle(ButtonStyle.Success);

                    const row = new ActionRowBuilder().addComponents(button);

                    await interaction.channel.send({ embeds: [embed], components: [row] });
                    return interaction.reply({ content: 'Panel beta testów został wysłany.', flags: [1 << 6] });
                }
            }
        }

        if (interaction.commandName === 'rekrutacja') {
            if (interaction.options.getSubcommand() === 'wyslij') {
                const embed = new EmbedBuilder()
                    .setColor(config.RECRUITMENT.COLOR)
                    .setTitle(config.RECRUITMENT.EMBED.TITLE)
                    .setDescription(config.RECRUITMENT.EMBED.DESCRIPTION)
                    .setImage(config.RECRUITMENT.EMBED.IMAGE)
                    .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` });

                const options = Object.values(config.RECRUITMENT.RANKS).map(rank => ({
                    label: rank.label,
                    value: rank.value,
                    emoji: rank.emoji,
                    description: `Złóż podanie na rangę ${rank.label}`
                }));

                const menu = new StringSelectMenuBuilder()
                    .setCustomId('recruit_rank_select')
                    .setPlaceholder('🎫| Wybierz rangę na którą chcesz kandydować')
                    .addOptions(options);

                const row = new ActionRowBuilder().addComponents(menu);

                await interaction.channel.send({ embeds: [embed], components: [row] });
                return interaction.reply({ content: 'Panel rekrutacyjny został wysłany.', flags: [1 << 6] });
            }
        }

        if (interaction.commandName === 'wystaw-legitke') {
            const dane = interaction.options.getString('dane');
            const parts = dane.split(' ');
            
            if (parts.length < 4) {
                return interaction.reply({ content: '❌ Niepoprawny format! Użyj: `/wystaw-legitke @użytkownik produkt kwota metoda`', flags: [1 << 6] });
            }

            const legitCheck = parts[0];
            const method = parts.pop();
            const amount = parts.pop();
            const product = parts.slice(1).join(' ');

            const legitChannel = await interaction.guild.channels.fetch(config.CHANNELS.LEGIT_CHECKS).catch(() => null);
            if (!legitChannel) return interaction.reply({ content: 'Nie znaleziono kanału dla legit checków w konfiguracji.', flags: [1 << 6] });

            const embed = new EmbedBuilder()
                .setColor(config.LEGIT_CHECK.COLOR)
                .setTitle(`${config.LEGIT_CHECK.EMOJI} ${config.LEGIT_CHECK.TITLE} ${config.LEGIT_CHECK.EMOJI}`)
                .setDescription(`### Informacje o transakcji:\n\n> **Wystawiający:** ${interaction.user}\n> **Kogo dotyczy:** ${legitCheck}\n> **Produkt:** ${product}\n> **Kwota:** ${amount}\n> **Metoda płatności:** ${method}\n\n**Status:** Pozytywny ${config.LEGIT_CHECK.EMOJI}`)
                .setImage(config.LEGIT_CHECK.IMAGE)
                .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` });

            await legitChannel.send({ embeds: [embed] });
            return interaction.reply({ content: `Pomyślnie wystawiono legitkę dla **${legitCheck}**!`, flags: [1 << 6] });
        }

        if (interaction.commandName === 'stworz-glosowanie') {
            const modal = new ModalBuilder()
                .setCustomId('votingModal')
                .setTitle('Tworzenie Głosowania');

            const opt1Name = new TextInputBuilder()
                .setCustomId('opt1Name')
                .setLabel('Nazwa opcji 1')
                .setPlaceholder('Np. Działka Gracza1')
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            const opt1Img = new TextInputBuilder()
                .setCustomId('opt1Img')
                .setLabel('Link do zdjęcia opcji 1')
                .setPlaceholder('https://...')
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            const opt2Name = new TextInputBuilder()
                .setCustomId('opt2Name')
                .setLabel('Nazwa opcji 2')
                .setPlaceholder('Np. Działka Gracza2')
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            const opt2Img = new TextInputBuilder()
                .setCustomId('opt2Img')
                .setLabel('Link do zdjęcia opcji 2')
                .setPlaceholder('https://...')
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            modal.addComponents(
                new ActionRowBuilder().addComponents(opt1Name),
                new ActionRowBuilder().addComponents(opt1Img),
                new ActionRowBuilder().addComponents(opt2Name),
                new ActionRowBuilder().addComponents(opt2Img)
            );

            await interaction.showModal(modal);
        }

        if (interaction.commandName === 'dodaj-do-glosowania') {
            const nick = interaction.options.getString('nick');
            const zdjecie = interaction.options.getString('zdjecie');
            const uzytkownik = interaction.options.getUser('uzytkownik');

            votingData.participants.push({ nick, zdjecie, userId: uzytkownik.id });
            saveVotes();

            return interaction.reply({ content: `Pomyślnie dodano działkę użytkownika **${nick}** do listy uczestników. Powiadomienie wysłane do ${uzytkownik}!` });
        }

        if (interaction.commandName === 'podgladglosowania') {
            if (!votingData.current) {
                return interaction.reply({ content: 'Obecnie nie trwa żadne głosowanie.', flags: [1 << 6] });
            }

            const { opt1, opt2 } = votingData.current;
            const total = opt1.votes.length + opt2.votes.length;
            const p1 = total === 0 ? 0 : Math.round((opt1.votes.length / total) * 100);
            const p2 = total === 0 ? 0 : Math.round((opt2.votes.length / total) * 100);

            const embed = new EmbedBuilder()
                .setColor(config.VOTING.COLOR)
                .setTitle(config.VOTING.TITLE)
                .setDescription(`Aktualne starcie:\n\n**${config.VOTING.EMOJI1} ${opt1.name}** vs **${config.VOTING.EMOJI2} ${opt2.name}**\n\nLiczba głosów: \`${total}\``)
                .addFields(
                    { name: opt1.name, value: `${p1}% (${opt1.votes.length} głosów)`, inline: true },
                    { name: opt2.name, value: `${p2}% (${opt2.votes.length} głosów)`, inline: true }
                )
                .setImage(config.VOTING.VS_IMAGE)
                .setFooter({ text: config.BOT.FOOTER_TEXT });

            return interaction.reply({ embeds: [embed] });
        }

        if (interaction.commandName === 'zakoncz-glosowanie') {
            const action = interaction.options.getString('akcja');

            if (action === 'end_round') {
                if (!votingData.current) return interaction.reply({ content: 'Nie ma aktywnej tury do zakończenia.', flags: [1 << 6] });
                await endVotingRound(interaction.channel);
                return interaction.reply({ content: 'Zakończono obecną turę.', flags: [1 << 6] });
            } else if (action === 'end_contest') {
                const sorted = votingData.winners.sort((a, b) => b.wins - a.wins).slice(0, 3);
                if (sorted.length === 0) return interaction.reply({ content: 'Brak danych o zwycięzcach tury.', flags: [1 << 6] });

                const topList = sorted.map((w, i) => `**${i + 1}. ${w.name}** (<@${w.userId}>) — ${w.wins} wygranych tur`).join('\n');

                const finalEmbed = new EmbedBuilder()
                    .setColor(config.VOTING.COLOR)
                    .setTitle('🏆 WYNIKI KOŃCOWE KONKURSU')
                    .setDescription(`Oto 3 najlepsze działki według głosowania:\n\n${topList}`)
                    .setFooter({ text: config.BOT.FOOTER_TEXT });

                votingData.winners = []; // Reset winners for next contest
                saveVotes();

                return interaction.reply({ embeds: [finalEmbed] });
            }
        }

        if (interaction.commandName === 'kandydaci') {
            const sub = interaction.options.getSubcommand();

            if (sub === 'lista') {
                if (votingData.participants.length === 0) return interaction.reply({ content: 'Lista kandydatów jest pusta.', flags: [1 << 6] });

                const list = votingData.participants.map((p, i) => `**${i + 1}.** ${p.nick} (<@${p.userId}>)`).join('\n');
                const embed = new EmbedBuilder()
                    .setColor(config.VOTING.COLOR)
                    .setTitle('📋 LISTA KANDYDATÓW')
                    .setDescription(list)
                    .setFooter({ text: config.BOT.FOOTER_TEXT });

                return interaction.reply({ embeds: [embed] });
            }

            if (sub === 'usun') {
                const id = interaction.options.getInteger('id') - 1;
                if (id < 0 || id >= votingData.participants.length) return interaction.reply({ content: 'Niepoprawne ID.', flags: [1 << 6] });

                const removed = votingData.participants.splice(id, 1)[0];
                saveVotes();
                return interaction.reply({ content: `Usunięto kandydata **${removed.nick}** z listy.` });
            }

            if (sub === 'start') {
                if (votingData.current) return interaction.reply({ content: 'Obecnie trwa już tura głosowania!', flags: [1 << 6] });
                if (votingData.participants.length < 2) return interaction.reply({ content: 'Potrzeba co najmniej 2 kandydatów na liście do rozpoczęcia nowej tury od zera.', flags: [1 << 6] });

                const p1 = votingData.participants.shift();
                const p2 = votingData.participants.shift();
                saveVotes();
                await startNewRound(interaction.channel, p1, p2);
                return interaction.reply({ content: 'Rozpoczęto nową turę!', flags: [1 << 6] });
            }

            if (sub === 'stop') {
                if (!votingData.current) return interaction.reply({ content: 'Obecnie nie trwa żadne głosowanie.', flags: [1 << 6] });
                await endVotingRound(interaction.channel);
                return interaction.reply({ content: 'Wymuszono zakończenie tury.', flags: [1 << 6] });
            }
        }
    }

    if (interaction.type === InteractionType.ModalSubmit) {
        if (interaction.customId === 'votingModal') {
            return interaction.reply({ content: 'Ten formularz jest przestarzały. Użyj `/kandydaci start` po dodaniu osób przez `/dodaj-do-glosowania`.', flags: [1 << 6] });
        }
    }

    if (interaction.isButton()) {
        if (interaction.customId === 'vote_opt1' || interaction.customId === 'vote_opt2') {
            if (!votingData.current) return interaction.reply({ content: 'Obecnie nie trwa żadne głosowanie.', flags: [1 << 6] });
            
            const userId = interaction.user.id;
            const { opt1, opt2 } = votingData.current;

            if (interaction.customId === 'vote_opt1') {
                if (opt1.votes.includes(userId)) return interaction.reply({ content: 'Już oddałeś głos na tę opcję!', flags: [1 << 6] });
                if (opt2.votes.includes(userId)) {
                    opt2.votes = opt2.votes.filter(id => id !== userId);
                }
                opt1.votes.push(userId);
            } else {
                if (opt2.votes.includes(userId)) return interaction.reply({ content: 'Już oddałeś głos na tę opcję!', flags: [1 << 6] });
                if (opt1.votes.includes(userId)) {
                    opt1.votes = opt1.votes.filter(id => id !== userId);
                }
                opt2.votes.push(userId);
            }

            saveVotes();

            const total = opt1.votes.length + opt2.votes.length;
            const p1 = total === 0 ? 0 : Math.round((opt1.votes.length / total) * 100);
            const p2 = total === 0 ? 0 : Math.round((opt2.votes.length / total) * 100);

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('vote_opt1')
                    .setLabel(`${p1}%`)
                    .setEmoji(config.VOTING.EMOJI1)
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId('vote_opt2')
                    .setLabel(`${p2}%`)
                    .setEmoji(config.VOTING.EMOJI2)
                    .setStyle(ButtonStyle.Primary)
            );

            return await interaction.update({ components: [row] });
        }
        if (interaction.customId === 'suggest_yes' || interaction.customId === 'suggest_no') {
            const suggestion = suggestions[interaction.message.id];
            if (!suggestion) return interaction.reply({ content: 'Nie znaleziono danych tej propozycji.', flags: [1 << 6] });

            const userId = interaction.user.id;
            const isYes = interaction.customId === 'suggest_yes';

            if (isYes) {
                if (suggestion.yes.includes(userId)) return interaction.reply({ content: 'Już zagłosowałeś na TAK!', flags: [1 << 6] });
                if (suggestion.no.includes(userId)) {
                    suggestion.no = suggestion.no.filter(id => id !== userId);
                }
                suggestion.yes.push(userId);
            } else {
                if (suggestion.no.includes(userId)) return interaction.reply({ content: 'Już zagłosowałeś na NIE!', flags: [1 << 6] });
                if (suggestion.yes.includes(userId)) {
                    suggestion.yes = suggestion.yes.filter(id => id !== userId);
                }
                suggestion.no.push(userId);
            }

            saveSuggestions();

            const total = suggestion.yes.length + suggestion.no.length;
            const yesPercent = total === 0 ? 0 : Math.round((suggestion.yes.length / total) * 100);
            const noPercent = total === 0 ? 0 : Math.round((suggestion.no.length / total) * 100);

            const updatedYesButton = new ButtonBuilder()
                .setCustomId('suggest_yes')
                .setLabel(`${yesPercent}%`)
                .setEmoji('<a:Tak:853365665489223690>')
                .setStyle(ButtonStyle.Success);

            const updatedNoButton = new ButtonBuilder()
                .setCustomId('suggest_no')
                .setLabel(`${noPercent}%`)
                .setEmoji('<a:Nie:853363249155670066>')
                .setStyle(ButtonStyle.Danger);

            const row = new ActionRowBuilder().addComponents(updatedYesButton, updatedNoButton);

            return await interaction.update({ components: [row] });
        }

        if (interaction.customId === 'giveaway_join') {
            const giveaway = giveaways.find(g => g.messageId === interaction.message.id);
            if (!giveaway || giveaway.ended) return interaction.reply({ content: 'Ten giveaway już się zakończył.', flags: [1 << 6] });

            if (giveaway.participants.includes(interaction.user.id)) {
                return interaction.reply({ content: 'Już bierzesz udział w tym giveawayu!', flags: [1 << 6] });
            }

            giveaway.participants.push(interaction.user.id);
            saveGiveaways();
            return interaction.reply({ content: 'Pomyślnie dołączono do giveawayu!', flags: [1 << 6] });
        }

        if (interaction.customId === 'contest_join_sv') {
            const userEntries = contest[interaction.user.id] || 0;
            if (userEntries >= config.CONTEST.MAX_ENTRIES) {
                return interaction.reply({ content: `Osiągnąłeś limit ${config.CONTEST.MAX_ENTRIES} zgłoszeń do konkursu.`, flags: [1 << 6] });
            }

            const modal = new ModalBuilder()
                .setCustomId('contest_modal_sv')
                .setTitle('Zgłoszenie do konkursu')
                .addComponents(
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('mc_nick')
                            .setLabel('Nick z Minecrafta')
                            .setPlaceholder('Twój nick w grze...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    ),
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('plot_name')
                            .setLabel('Nazwa działki')
                            .setPlaceholder('Nazwa twojej działki...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    ),
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('plot_theme')
                            .setLabel('Motyw')
                            .setPlaceholder('Główny motyw budowli...')
                            .setStyle(TextInputStyle.Paragraph)
                            .setRequired(true)
                    )
                );

            await interaction.showModal(modal);
        }

        if (interaction.customId === 'order_bot') {
            const modal = new ModalBuilder()
                .setCustomId('modal_order_bot')
                .setTitle('Zamówienie: Bot Discord')
                .addComponents(
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('server_name')
                            .setLabel('Nazwa serwera')
                            .setPlaceholder('Wpisz nazwę swojego serwera...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    ),
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('features')
                            .setLabel('Funkcje bota')
                            .setPlaceholder('Jakie funkcje chciałbyś mieć w bocie?')
                            .setStyle(TextInputStyle.Paragraph)
                            .setRequired(true)
                    ),
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('contact')
                            .setLabel('Dodatkowy kontakt')
                            .setPlaceholder('Np. e-mail lub inny nick DC...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(false)
                    ),
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('theme')
                            .setLabel('Motyw kolorystyczny')
                            .setPlaceholder('Jakie kolory preferujesz?')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(false)
                    )
                );
            await interaction.showModal(modal);
        }

        if (interaction.customId === 'order_www') {
            const modal = new ModalBuilder()
                .setCustomId('modal_order_www')
                .setTitle('Zamówienie: Strona WWW')
                .addComponents(
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('server_name')
                            .setLabel('Nazwa serwera')
                            .setPlaceholder('Wpisz nazwę swojego serwera...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    ),
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('theme')
                            .setLabel('Motyw strony')
                            .setPlaceholder('Np. ciemny, jasny, kolorystyka...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    ),
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('modes')
                            .setLabel('Tryby serwera')
                            .setPlaceholder('Jakie tryby są na serwerze?')
                            .setStyle(TextInputStyle.Paragraph)
                            .setRequired(true)
                    )
                );
            await interaction.showModal(modal);
        }

        if (interaction.customId === 'order_plugins') {
            const modal = new ModalBuilder()
                .setCustomId('modal_order_plugins')
                .setTitle('Zamówienie: Paczka Pluginów')
                .addComponents(
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('server_name')
                            .setLabel('Nazwa serwera')
                            .setPlaceholder('Wpisz nazwę swojego serwera...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    ),
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('mode')
                            .setLabel('Wybierz tryb (Survival / Lobby)')
                            .setPlaceholder('Wpisz wybrany tryb...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    )
                );
            await interaction.showModal(modal);
        }

        if (interaction.customId === 'order_premium') {
            const modal = new ModalBuilder()
                .setCustomId('modal_order_premium')
                .setTitle('Zamówienie: Strefa Premium')
                .addComponents(
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('mc_nick')
                            .setLabel('Nick z Minecraft')
                            .setPlaceholder('Twój nick w grze...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    ),
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('payment')
                            .setLabel('Metoda płatności')
                            .setPlaceholder('Blik / PayPal / PSC')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    )
                );
            await interaction.showModal(modal);
        }

        if (interaction.customId === 'beta_test_apply') {
            const modal = new ModalBuilder()
                .setCustomId('beta_test_modal')
                .setTitle('Wniosek o Beta Testy')
                .addComponents(
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('mc_nick')
                            .setLabel('Nick z Minecrafta')
                            .setPlaceholder('Twój nick w grze...')
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    )
                );
            await interaction.showModal(modal);
        }

        if (interaction.customId === 'beta_test_accept') {
            const userId = interaction.message.embeds[0].footer.text.split(': ')[1];
            const member = await interaction.guild.members.fetch(userId).catch(() => null);
            const role = interaction.guild.roles.cache.get(config.BETA_TESTS.ROLE_ELITA);

            if (member && role) {
                await member.roles.add(role).catch(() => {});
                const dmEmbed = new EmbedBuilder()
                    .setColor('#00ff00')
                    .setTitle('BETA TESTY - WYNIK')
                    .setDescription(`Twój wniosek o beta testy został **zaakceptowany**! Otrzymałeś rangę ELITA.`)
                    .setImage(config.BETA_TESTS.BOXPVP.IMAGE)
                    .setFooter({ text: config.BOT.FOOTER_TEXT });
                await member.send({ embeds: [dmEmbed] }).catch(() => {});
            }

            const embed = EmbedBuilder.from(interaction.message.embeds[0])
                .setColor('#00ff00')
                .setTitle('Wniosek Zaakceptowany');

            await interaction.message.edit({ embeds: [embed], components: [] });
            return interaction.reply({ content: 'Wniosek został zaakceptowany.', flags: [1 << 6] });
        }

        if (interaction.customId === 'beta_test_reject') {
            const userId = interaction.message.embeds[0].footer.text.split(': ')[1];
            const member = await interaction.guild.members.fetch(userId).catch(() => null);

            if (member) {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('BETA TESTY - WYNIK')
                    .setDescription(`Twój wniosek o beta testy został **odrzucony**.`)
                    .setImage(config.BETA_TESTS.BOXPVP.IMAGE)
                    .setFooter({ text: config.BOT.FOOTER_TEXT });
                await member.send({ embeds: [dmEmbed] }).catch(() => {});
            }

            const embed = EmbedBuilder.from(interaction.message.embeds[0])
                .setColor('#ff0000')
                .setTitle('Wniosek Odrzucony');

            await interaction.message.edit({ embeds: [embed], components: [] });
            return interaction.reply({ content: 'Wniosek został odrzucony.', flags: [1 << 6] });
        }
    }

    if (interaction.isStringSelectMenu()) {
        if (interaction.customId === 'ticket_category') {
            const cooldown = cooldowns.get(interaction.user.id);
            if (cooldown && cooldown > Date.now()) {
                const remaining = Math.ceil((cooldown - Date.now()) / 1000);
                return interaction.reply({
                    content: config.MESSAGES.COOLDOWN.replace('{time}', remaining),
                    flags: [1 << 6]
                });
            }

            const userTickets = interaction.guild.channels.cache.filter(
                channel => channel.name.startsWith(`ticket-${interaction.user.username}`) && !channel.name.endsWith('-closed')
            );
            if (userTickets.size >= 5) {
                return interaction.reply({
                    content: config.MESSAGES.EXISTING_TICKET,
                    flags: [1 << 6]
                });
            }

            const selected = interaction.values[0];
            const categoryName = selected;
            const channelName = `ticket-${interaction.user.username}-${Date.now()}`;

            try {
                cooldowns.set(interaction.user.id, Date.now() + config.TICKETS.COOLDOWN);

                const adminRole = interaction.guild.roles.cache.get(config.ROLES.ADMIN);
                if (!adminRole) {
                    console.error(`Rola ADMIN o ID ${config.ROLES.ADMIN} nie została znaleziona!`);
                    return interaction.reply({
                        content: 'Błąd: Rola administratora nie została znaleziona.',
                        flags: [1 << 6]
                    });
                }

                const ticketCategory = interaction.guild.channels.cache.get(config.CATEGORIES.TICKETS);
                if (!ticketCategory) {
                    console.error(`Kategoria ticketów o ID ${config.CATEGORIES.TICKETS} nie została znaleziona!`);
                    return interaction.reply({
                        content: 'Błąd: Kategoria ticketów nie została znaleziona.',
                        flags: [1 << 6]
                    });
                }

                const permissionOverwrites = [
                    { id: interaction.guild.id, deny: ['ViewChannel'] },
                    { id: interaction.user.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] },
                    { id: adminRole.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory', 'ManageChannels'] },
                ];

                const ticketChannel = await interaction.guild.channels.create({
                    name: channelName,
                    type: ChannelType.GuildText,
                    parent: ticketCategory.id,
                    permissionOverwrites: permissionOverwrites,
                });

                const ticketEmbed = new EmbedBuilder()
                    .setColor(config.EMBEDS.TICKET_PANEL.COLOR)
                    .setTitle(`Utworzono Ticket`)
                    .setDescription(`**Kategoria:** \`${categoryName}\`\n**Utworzono:** <t:${Math.floor(Date.now() / 1000)}:F>`)
                    .setImage(config.EMBEDS.TICKET_PANEL.IMAGE)
                    .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` });

                const ticketManageMenu = new StringSelectMenuBuilder()
                    .setCustomId('ticket_manage')
                    .setPlaceholder('⚙️| Zarządzaj ticketem')
                    .addOptions(config.TICKETS.MANAGEMENT_OPTIONS);

                const menuRow = new ActionRowBuilder().addComponents(ticketManageMenu);

                await ticketChannel.send({
                    content: `${interaction.user}, twój ticket został utworzony`,
                    embeds: [ticketEmbed],
                    components: [menuRow]
                });

                await interaction.reply({
                    content: config.MESSAGES.TICKET_CREATED.replace('{channelId}', ticketChannel.id),
                    flags: [1 << 6]
                });

            } catch (error) {
                console.error('Błąd przy tworzeniu ticketa:', error);
                await interaction.reply({ 
                    content: config.MESSAGES.TICKET_ERROR, 
                    flags: [1 << 6]
                });
            }
        }

        if (interaction.customId === 'recruit_rank_select') {
            const selected = interaction.values[0];
            const rankKey = Object.keys(config.RECRUITMENT.RANKS).find(key => config.RECRUITMENT.RANKS[key].value === selected);
            const rank = config.RECRUITMENT.RANKS[rankKey];

            if (!rank) return interaction.reply({ content: 'Nieznana ranga rekrutacyjna.', flags: [1 << 6] });

            const modal = new ModalBuilder()
                .setCustomId(`recruit_modal_${rankKey}`)
                .setTitle(`Rekrutacja: ${rank.label}`);

            const components = rank.questions.map(q => {
                return new ActionRowBuilder().addComponents(
                    new TextInputBuilder()
                        .setCustomId(q.id)
                        .setLabel(q.label)
                        .setPlaceholder(q.placeholder)
                        .setStyle(TextInputStyle[q.style])
                        .setRequired(true)
                );
            });

            modal.addComponents(components);

            await interaction.showModal(modal);
        }

        if (interaction.customId === 'ticket_manage') {
            const selected = interaction.values[0];

            switch (selected) {
                case 'close_ticket':
                    if (!interaction.member.roles.cache.has(config.ROLES.ADMIN)) {
                        return interaction.reply({ 
                            content: config.MESSAGES.NO_PERMISSION.replace('{action}', 'zamknięcia tego ticketa'), 
                            flags: [1 << 6]
                        });
                    }
                    await interaction.reply({ 
                        content: config.MESSAGES.CLOSING_TICKET, 
                        flags: [1 << 6]
                    });
                    setTimeout(() => interaction.channel.delete().catch(console.error), 5000);
                    break;

                case 'claim_ticket':
                    if (!interaction.member.roles.cache.has(config.ROLES.ADMIN)) {
                        return interaction.reply({ 
                            content: config.MESSAGES.NO_PERMISSION.replace('{action}', 'przejęcia tego ticketa'), 
                            flags: [1 << 6]
                        });
                    }
                    try {
                        await interaction.channel.permissionOverwrites.delete(config.ROLES.ADMIN);
                        await interaction.channel.permissionOverwrites.edit(interaction.member.id, {
                            ViewChannel: true,
                            SendMessages: true,
                            ReadMessageHistory: true
                        });
                        await interaction.reply({ 
                            content: config.MESSAGES.TICKET_CLAIMED.replace('{userId}', interaction.member.id)
                        });
                    } catch (error) {
                        console.error(config.LOGS.TICKET_CLAIM_ERROR, error);
                        await interaction.reply({ 
                            content: 'Wystąpił błąd podczas przejmowania ticketa.', 
                            flags: [1 << 6]
                        });
                    }
                    break;

                case 'unclaim_ticket':
                    if (!interaction.member.roles.cache.has(config.ROLES.ADMIN)) {
                        return interaction.reply({ 
                            content: config.MESSAGES.NO_PERMISSION.replace('{action}', 'odprzejmowania tego ticketa'), 
                            flags: [1 << 6]
                        });
                    }
                    const hasClaimed = (
                        interaction.channel.permissionOverwrites.cache.has(interaction.member.id) &&
                        !interaction.channel.permissionOverwrites.cache.has(config.ROLES.ADMIN)
                    );
                    if (!hasClaimed) {
                        return interaction.reply({
                            content: 'Nie możesz opuścić ticketa, którego nie przejąłeś!',
                            flags: [1 << 6]
                        });
                    }
                    try {
                        const username = interaction.channel.name.split('-')[1];
                        const ticketCreator = interaction.guild.members.cache.find(m => m.user.username === username);
                        if (!ticketCreator) return interaction.reply('Nie można znaleźć twórcy ticketu!');

                        await interaction.channel.permissionOverwrites.set([
                            { id: interaction.guild.id, deny: ['ViewChannel'] },
                            { id: ticketCreator.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] },
                            { id: config.ROLES.ADMIN, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory', 'ManageChannels'] },
                        ]);

                        await interaction.reply(config.MESSAGES.TICKET_UNCLAIMED.replace('{userId}', interaction.member.id));
                    } catch (error) {
                        console.error(config.LOGS.TICKET_UNCLAIM_ERROR, error);
                        await interaction.reply('Wystąpił błąd podczas odprzejmowania ticketu.');
                    }
                    break;
            }
        }
    }

    if (interaction.isStringSelectMenu() && interaction.customId === config.VERIFICATION.SELECT_MENU.CUSTOM_ID) {
        const selected = interaction.values[0];
        
        if (selected === 'start_verification') {
            if (interaction.member.roles.cache.has(config.ROLES.VERIFIED)) {
                return interaction.reply({ content: config.VERIFICATION.MESSAGES.ALREADY_VERIFIED, flags: [1 << 6] });
            }
            
            const mathQuestion = generateMathQuestion();
            
            // Zapisz pytanie dla tego użytkownika
            verificationQuestions.set(interaction.user.id, mathQuestion);
            
            const modal = new ModalBuilder()
                .setCustomId(config.VERIFICATION.MODAL.CUSTOM_ID)
                .setTitle(config.VERIFICATION.MODAL.TITLE)
                .addComponents(
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId('verificationAnswer')
                            .setLabel(`${config.VERIFICATION.MODAL.INPUT_LABEL}: ${mathQuestion.question}`)
                            .setPlaceholder(config.VERIFICATION.MODAL.PLACEHOLDER)
                            .setStyle(TextInputStyle.Short)
                            .setRequired(true)
                    )
                );

            try {
                await interaction.showModal(modal);
            } catch (error) {
                console.error(config.VERIFICATION.MESSAGES.MODAL_ERROR, error);
            }
        }
    }

    if (interaction.isModalSubmit() && interaction.customId === config.VERIFICATION.MODAL.CUSTOM_ID) {
        const userAnswer = interaction.fields.getTextInputValue('verificationAnswer');
        const userQuestion = verificationQuestions.get(interaction.user.id);
        
        if (!userQuestion) {
            return interaction.reply({ 
                content: 'Pytanie weryfikacyjne wygasło. Spróbuj ponownie.', 
                flags: [1 << 6] 
            });
        }
        
        if (userAnswer === userQuestion.answer) {
            const role = interaction.guild.roles.cache.get(config.ROLES.VERIFIED);
            if (!role) {
                return interaction.reply({ content: config.VERIFICATION.MESSAGES.ROLE_ERROR, flags: [1 << 6] });
            }

            await interaction.member.roles.add(role);
            verificationQuestions.delete(interaction.user.id); // Usuń pytanie po udanej weryfikacji
            await interaction.reply({ content: config.VERIFICATION.MESSAGES.SUCCESS, flags: [1 << 6] });
        } else {
            verificationQuestions.delete(interaction.user.id); // Usuń pytanie po błędnej odpowiedzi
            await interaction.reply({ 
                content: `${config.VERIFICATION.MESSAGES.ERROR} Poprawna odpowiedź to: ${userQuestion.answer}`, 
                flags: [1 << 6] 
            });
        }
    }

    if (interaction.isModalSubmit() && interaction.customId === 'contest_modal_sv') {
        const mcNick = interaction.fields.getTextInputValue('mc_nick');
        const plotName = interaction.fields.getTextInputValue('plot_name');
        const plotTheme = interaction.fields.getTextInputValue('plot_theme');

        const userEntries = contest[interaction.user.id] || 0;
        if (userEntries >= config.CONTEST.MAX_ENTRIES) {
            return interaction.reply({ content: `Osiągnąłeś limit ${config.CONTEST.MAX_ENTRIES} zgłoszeń do konkursu.`, flags: [1 << 6] });
        }

        const submissionChannel = interaction.guild.channels.cache.get(config.CHANNELS.CONTEST_SUBMISSIONS);
        if (!submissionChannel) {
            return interaction.reply({ content: 'Błąd: Kanał zgłoszeń nie został skonfigurowany.', flags: [1 << 6] });
        }

        const embed = new EmbedBuilder()
            .setColor(config.CONTEST.COLOR)
            .setTitle('📝 Nowe zgłoszenie do konkursu')
            .addFields(
                { name: '👤 Zgłaszający', value: `${interaction.user} (\`${interaction.user.tag}\`)`, inline: true },
                { name: '🎮 Nick MC', value: `\`${mcNick}\``, inline: true },
                { name: '🏘️ Nazwa działki', value: `\`${plotName}\``, inline: true },
                { name: '🎨 Motyw', value: plotTheme }
            )
            .setTimestamp()
            .setFooter({ text: config.BOT.FOOTER_TEXT });

        try {
            await submissionChannel.send({ embeds: [embed] });

            contest[interaction.user.id] = userEntries + 1;
            saveContest();

            await interaction.reply({ content: 'Twoje zgłoszenie zostało pomyślnie wysłane!', flags: [1 << 6] });

            // Powiadomienie na PV
            const dmEmbed = new EmbedBuilder()
                .setColor(config.CONTEST.COLOR)
                .setTitle('✅ Potwierdzenie zgłoszenia')
                .setDescription(`Twoje zgłoszenie do konkursu **Najładniejsza działka** zostało zarejestrowane!\n\n**Nick MC:** ${mcNick}\n**Nazwa działki:** ${plotName}\n**Motyw:** ${plotTheme}\n\nLiczba Twoich zgłoszeń: **${contest[interaction.user.id]}/${config.CONTEST.MAX_ENTRIES}**`)
                .setFooter({ text: config.BOT.FOOTER_TEXT });

            await interaction.user.send({ embeds: [dmEmbed] }).catch(() => {
                console.log(`Nie można wysłać DM do ${interaction.user.tag}`);
            });

        } catch (error) {
            console.error('Błąd podczas przetwarzania zgłoszenia konkursowego:', error);
            await interaction.reply({ content: 'Wystąpił błąd podczas wysyłania zgłoszenia.', flags: [1 << 6] });
        }
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('recruit_modal_')) {
        const rankKey = interaction.customId.replace('recruit_modal_', '');
        const rank = config.RECRUITMENT.RANKS[rankKey];

        if (!rank) return interaction.reply({ content: 'Błąd: Nie znaleziono konfiguracji rangi.', flags: [1 << 6] });

        const submissionChannelId = config.CHANNELS.RECRUITMENT[rankKey];
        const submissionChannel = interaction.guild.channels.cache.get(submissionChannelId);

        if (!submissionChannel) {
            return interaction.reply({ content: 'Błąd: Kanał rekrutacyjny dla tej rangi nie jest skonfigurowany.', flags: [1 << 6] });
        }

        const fields = rank.questions.map(q => ({
            name: q.label,
            value: interaction.fields.getTextInputValue(q.id) || 'Brak'
        }));

        const embed = new EmbedBuilder()
            .setColor(config.RECRUITMENT.COLOR)
            .setTitle(`📜 Nowe podanie na rangę: ${rank.label}`)
            .addFields(
                { name: '👤 Kandydat', value: `${interaction.user} (\`${interaction.user.tag}\`)`, inline: false },
                ...fields
            )
            .setTimestamp()
            .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ID: ${interaction.user.id}` });

        try {
            await submissionChannel.send({ embeds: [embed] });
            await interaction.reply({ content: 'Twoje podanie zostało pomyślnie wysłane!', flags: [1 << 6] });

            // Powiadomienie na PV
            const dmEmbed = new EmbedBuilder()
                .setColor(config.RECRUITMENT.COLOR)
                .setTitle('✅ Potwierdzenie wysłania podania')
                .setDescription(`Twoje podanie na rangę **${rank.label}** zostało pomyślnie wysłane. Czekaj cierpliwie na decyzję administracji!`)
                .setFooter({ text: config.BOT.FOOTER_TEXT });

            await interaction.user.send({ embeds: [dmEmbed] }).catch(() => {});
        } catch (error) {
            console.error('Błąd podczas wysyłania podania rekrutacyjnego:', error);
            await interaction.reply({ content: 'Wystąpił błąd podczas wysyłania podania.', flags: [1 << 6] });
        }
    }

    if (interaction.isModalSubmit() && (interaction.customId === 'modal_order_bot' || interaction.customId === 'modal_order_www' || interaction.customId === 'modal_order_plugins' || interaction.customId === 'modal_order_premium')) {
        let orderType = '';
        let details = '';
        let channelName = '';

        if (interaction.customId === 'modal_order_bot') {
            orderType = '🤖 Zamówienie: Bot Discord';
            const serverName = interaction.fields.getTextInputValue('server_name');
            const features = interaction.fields.getTextInputValue('features');
            const contact = interaction.fields.getTextInputValue('contact') || 'Brak';
            const theme = interaction.fields.getTextInputValue('theme') || 'Brak';
            details = `**Serwer:** ${serverName}\n**Funkcje:** ${features}\n**Kontakt:** ${contact}\n**Motyw:** ${theme}`;
            channelName = `bot-${interaction.user.username}`;
        } else if (interaction.customId === 'modal_order_www') {
            orderType = '🌐 Zamówienie: Strona WWW';
            const serverName = interaction.fields.getTextInputValue('server_name');
            const theme = interaction.fields.getTextInputValue('theme');
            const modes = interaction.fields.getTextInputValue('modes');
            details = `**Serwer:** ${serverName}\n**Motyw:** ${theme}\n**Tryby:** ${modes}`;
            channelName = `www-${interaction.user.username}`;
        } else if (interaction.customId === 'modal_order_plugins') {
            orderType = '📦 Zamówienie: Paczka Pluginów';
            const serverName = interaction.fields.getTextInputValue('server_name');
            const mode = interaction.fields.getTextInputValue('mode');
            details = `**Serwer:** ${serverName}\n**Wybrany tryb:** ${mode}`;
            channelName = `plugins-${interaction.user.username}`;
        } else if (interaction.customId === 'modal_order_premium') {
            orderType = '💎 Zamówienie: Strefa Premium';
            const mcNick = interaction.fields.getTextInputValue('mc_nick');
            const payment = interaction.fields.getTextInputValue('payment');
            details = `**Nick MC:** ${mcNick}\n**Metoda płatności:** ${payment}`;
            channelName = `premium-${interaction.user.username}`;
        }

        try {
            const adminRole = interaction.guild.roles.cache.get(config.ROLES.ADMIN);
            const ticketCategory = interaction.guild.channels.cache.get(config.CATEGORIES.TICKETS);

            if (!ticketCategory) return interaction.reply({ content: 'Błąd: Kategoria ticketów nie została znaleziona.', flags: [1 << 6] });

            const ticketChannel = await interaction.guild.channels.create({
                name: `${channelName}-${Date.now()}`,
                type: ChannelType.GuildText,
                parent: ticketCategory.id,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: ['ViewChannel'] },
                    { id: interaction.user.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] },
                    { id: adminRole ? adminRole.id : interaction.guild.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory', 'ManageChannels'] },
                ],
            });

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle(`Nowe zamówienie: ${orderType}`)
                .setDescription(`Użytkownik: ${interaction.user}\n\n${details}`)
                .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` })
                .setImage(config.VERIFICATION.EMBED.IMAGE);

            const ticketManageMenu = new StringSelectMenuBuilder()
                .setCustomId('ticket_manage')
                .setPlaceholder('⚙️| Zarządzaj zamówieniem')
                .addOptions(config.TICKETS.MANAGEMENT_OPTIONS);

            const menuRow = new ActionRowBuilder().addComponents(ticketManageMenu);

            await ticketChannel.send({
                content: `${interaction.user} | ${adminRole ? `<@&${adminRole.id}>` : '@everyone'}`,
                embeds: [embed],
                components: [menuRow]
            });

            await interaction.reply({
                content: `Twoje zamówienie zostało złożone! Kanał: <#${ticketChannel.id}>`,
                flags: [1 << 6]
            });

        } catch (error) {
            console.error('Błąd przy tworzeniu kanału zamówienia:', error);
            await interaction.reply({ content: 'Wystąpił błąd przy składaniu zamówienia.', flags: [1 << 6] });
        }
    }

    if (interaction.isModalSubmit() && interaction.customId === 'beta_test_modal') {
        const mcNick = interaction.fields.getTextInputValue('mc_nick');

        const embed = new EmbedBuilder()
            .setColor(config.BETA_TESTS.COLOR)
            .setTitle('Nowy wniosek o Beta Testy')
            .addFields(
                { name: 'Użytkownik', value: `${interaction.user} (${interaction.user.id})`, inline: true },
                { name: 'Nick Minecraft', value: mcNick, inline: true }
            )
            .setFooter({ text: `ID Użytkownika: ${interaction.user.id}` });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('beta_test_accept')
                .setLabel('Przyjmij')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId('beta_test_reject')
                .setLabel('Odrzuć')
                .setStyle(ButtonStyle.Danger)
        );

        const channel = interaction.guild.channels.cache.get(config.BETA_TESTS.SUBMISSIONS_CHANNEL);
        if (channel) {
            await channel.send({ embeds: [embed], components: [row] });
            await interaction.reply({ content: 'Twój wniosek został wysłany! Otrzymasz powiadomienie po jego rozpatrzeniu.', flags: [1 << 6] });
        } else {
            await interaction.reply({ content: 'Błąd: Kanał zgłoszeń nie został skonfigurowany.', flags: [1 << 6] });
        }
    }
});

// ---------------  AUTOMOD ----------------

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  if (message.channelId === config.CHANNELS.SUGGESTIONS) {
    await message.delete().catch(() => {});
    
    const suggestionEmbed = new EmbedBuilder()
      .setColor(config.SUGGESTION.COLOR)
      .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTitle('Nowa Propozycja!')
      .setDescription(`\`\`\`\n${message.content}\n\`\`\`\n*(przykład)*`)
      .setImage(config.SUGGESTION.IMAGE)
      .setFooter({ text: `Zaproponowano przez ${message.author.id}` })
      .setTimestamp();

    const yesButton = new ButtonBuilder()
      .setCustomId('suggest_yes')
      .setLabel('0%')
      .setEmoji('<a:Tak:853365665489223690>')
      .setStyle(ButtonStyle.Success);

    const noButton = new ButtonBuilder()
      .setCustomId('suggest_no')
      .setLabel('0%')
      .setEmoji('<a:Nie:853363249155670066>')
      .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder().addComponents(yesButton, noButton);

    const sentMessage = await message.channel.send({ embeds: [suggestionEmbed], components: [row] });

    suggestions[sentMessage.id] = {
      authorId: message.author.id,
      content: message.content,
      yes: [],
      no: []
    };
    saveSuggestions();
    return;
  }

  if (!message.guild) return;

  const hasAllowedRole = message.member.roles.cache.has(config.ROLES.ADMIN);
  if (hasAllowedRole) return;

  if (containsBadWords(message.content)) {
    await message.delete();
    return;
  }

  if (containsLinks(message.content) && !isLinkAllowed(message.content)) {
    await message.delete();
    return;
  }

  if (/(discord\.gg\/\w+|discordapp\.com\/invite\/\w+)/i.test(message.content)) {
    await message.delete();
    console.log(config.LOGS.MESSAGE_DELETED.replace('{tag}', message.author.tag).replace('{id}', message.author.id).replace('{content}', message.content));
    return;
  }

  if (containsBlacklistedWords(message.content)) {
    await message.delete();
    return;
  }
});

client.on(Events.ChannelDelete, async (channel) => {
    if (channel.name.startsWith('ticket-')) {
        console.log(`[TICKET] Kanał ticketa ${channel.name} został usunięty.`);
    }
});

function containsBadWords(content) {
  const lowerCaseContent = content.toLowerCase();
  return config.AUTOMOD.BAD_WORDS.some(word => lowerCaseContent.includes(word));
}

function containsLinks(content) {
  const urlRegex = /https?:\/\/[^\s]+/g;
  return urlRegex.test(content);
}

function isLinkAllowed(content) {
  const urlRegex = /https?:\/\/[^\s]+/g;
  const urls = content.match(urlRegex);
  if (!urls) return false;

  return urls.every(url => {
    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname.toLowerCase();
      
      const isAllowedDomain = config.AUTOMOD.ALLOWED_DOMAINS.some(allowed => {
        const allowedDomain = allowed.toLowerCase();
        return domain === allowedDomain || domain.endsWith('.' + allowedDomain);
      });
      
      if (isAllowedDomain) return true;
      
      if (domain.includes('tenor.com') || domain.includes('giphy.com')) {
        return true;
      }
      
      if (domain.includes('media.discordapp.net') || domain.includes('cdn.discordapp.com')) {
        return true;
      }
      
      return false;
    } catch (error) {
      return false;
    }
  });
}

function containsBlacklistedWords(content) {
  const lowerCaseContent = content.toLowerCase();
  return config.AUTOMOD.BLACKLISTED_WORDS.some(word => lowerCaseContent.includes(word));
}

// ------------ NADAWANIE ROLI GRACZ ------------------

client.on('guildMemberAdd', async (member) => {
  try {
    const role = member.guild.roles.cache.get(config.ROLES.PLAYER);
    if (role) {
      await member.roles.add(role);
      console.log(config.MESSAGES.ROLE_ADDED.replace('{roleName}', role.name).replace('{userTag}', member.user.tag));
    } else {
      console.log(config.LOGS.ROLE_NOT_FOUND);
    }
  } catch (error) {
    console.error(config.LOGS.ROLE_ERROR, error);
  }

  const welcomeEmbed = new EmbedBuilder()
    .setColor(config.WELCOME.COLOR)
    .setTitle(config.WELCOME.TITLE.replace('{user}', member.user.username))
    .setDescription(config.WELCOME.DESCRIPTION.replace('{memberCount}', member.guild.memberCount))
    .setThumbnail(member.user.displayAvatarURL())
    .setImage(config.WELCOME.IMAGE)
    .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` });

  const pad1 = 'ㅤㅤㅤ';
  const pad2 = '⠀⠀⠀⠀';
  const pad3 = '　　　';

  const label = `${pad1}${pad2}${pad3}${config.WELCOME.BUTTON_LABEL}${pad3}${pad2}${pad1}`;

  const disabledButton = new ButtonBuilder()
    .setCustomId('disabled_welcome_button')
    .setLabel(label)
    .setStyle(ButtonStyle.Danger)
    .setDisabled(true);

  const row = new ActionRowBuilder().addComponents(disabledButton);

  const welcomeChannel = member.guild.channels.cache.get(config.CHANNELS.WELCOME);
  if (welcomeChannel) {
    welcomeChannel.send({ embeds: [welcomeEmbed], components: [row] });
  }

  // PW Powitanie
  if (config.WELCOME.DM.ENABLED) {
    const dmEmbed = new EmbedBuilder()
      .setColor(config.WELCOME.COLOR)
      .setTitle(config.WELCOME.DM.TITLE)
      .setDescription(config.WELCOME.DM.DESCRIPTION)
      .setImage(config.WELCOME.IMAGE)
      .setFooter({ text: config.BOT.FOOTER_TEXT });

    member.send({ embeds: [dmEmbed] }).catch(() => {
      console.log(`Nie udało się wysłać wiadomości powitalnej do ${member.user.tag} (zablokowane PW).`);
    });
  }
});

// ---------------- WERYFIKACJA --------------- //

// Map do przechowywania pytań weryfikacyjnych dla użytkowników
const verificationQuestions = new Map();

// Funkcja do generowania losowego pytania matematycznego
function generateMathQuestion() {
    const { MIN_NUMBER, MAX_NUMBER, OPERATIONS, MAX_RESULT } = config.VERIFICATION.MATH;
    
    let question, answer;
    let attempts = 0;
    const maxAttempts = 10;
    
    do {
        const num1 = Math.floor(Math.random() * (MAX_NUMBER - MIN_NUMBER + 1)) + MIN_NUMBER;
        const num2 = Math.floor(Math.random() * (MAX_NUMBER - MIN_NUMBER + 1)) + MIN_NUMBER;
        const operation = OPERATIONS[Math.floor(Math.random() * OPERATIONS.length)];
        
        switch (operation) {
            case '+':
                answer = num1 + num2;
                question = `${num1} + ${num2}`;
                break;
            case '-':
                // Upewniamy się, że wynik jest dodatni
                if (num1 >= num2) {
                    answer = num1 - num2;
                    question = `${num1} - ${num2}`;
                } else {
                    answer = num2 - num1;
                    question = `${num2} - ${num1}`;
                }
                break;
            case '*':
                answer = num1 * num2;
                question = `${num1} × ${num2}`;
                break;
            default:
                answer = num1 + num2;
                question = `${num1} + ${num2}`;
        }
        
        attempts++;
    } while (answer > MAX_RESULT && attempts < maxAttempts);
    
    return { question, answer: answer.toString() };
}

async function sendVerificationMessage() {
    const channel = client.channels.cache.get(config.CHANNELS.VERIFICATION);
    if (!channel) {
        console.error(config.VERIFICATION.MESSAGES.CHANNEL_ERROR);
        return;
    }

    const embed = new EmbedBuilder()
        .setColor(config.VERIFICATION.EMBED.COLOR)
        .setTitle(config.VERIFICATION.EMBED.TITLE)
        .setDescription(config.VERIFICATION.EMBED.DESCRIPTION)
        .setImage(config.VERIFICATION.EMBED.IMAGE)
        .setFooter({ text: `${config.BOT.FOOTER_TEXT} • ${formatDateTime(new Date())}` });

    const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId(config.VERIFICATION.SELECT_MENU.CUSTOM_ID)
            .setPlaceholder(config.VERIFICATION.SELECT_MENU.PLACEHOLDER)
            .addOptions(config.VERIFICATION.SELECT_MENU.OPTIONS)
    );

    await channel.send({ embeds: [embed], components: [row] })
        .then(() => {
            console.log(config.VERIFICATION.MESSAGES.SENT);
        })
        .catch(err => console.error(config.VERIFICATION.MESSAGES.SEND_ERROR, err));
}

client.login(config.TOKEN);