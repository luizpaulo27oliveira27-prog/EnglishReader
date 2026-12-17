const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// Localização do arquivo principal
const filePath = path.resolve(
    __dirname,
    '../src/app/index.tsx'
);

// Leitura do conteúdo em UTF-8
const sourceCode = fs.readFileSync(filePath, 'utf8');

// Interpretação da estrutura TypeScript
const sourceFile = ts.createSourceFile(
    filePath,
    sourceCode,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
);

// Localizar declarações no arquivo
function findDeclaration(name) {
    for (const statement of sourceFile.statements) {
        if (!ts.isVariableStatement(statement)) continue;

        for (const declaration of statement.declarationList.declarations) {
            if (
                ts.isIdentifier(declaration.name) &&
                declaration.name.text === name
            ) {
                return declaration.initializer;
            }
        }
    }

    return undefined;
}

// Localizar os conteúdos do aplicativo
const wordsNode = findDeclaration('words');
const expressionsNode = findDeclaration('expressionDictionary');
const storiesNode = findDeclaration('stories');

// Verificar se todos foram encontrados
if (
    !wordsNode ||
    !ts.isObjectLiteralExpression(wordsNode) ||
    !expressionsNode ||
    !ts.isObjectLiteralExpression(expressionsNode) ||
    !storiesNode ||
    !ts.isArrayLiteralExpression(storiesNode)
) {
    console.error('ERRO: Estrutura de conteúdo não encontrada.');
    process.exit(1);
}

// Relatório inicial
console.log('\n====================================');
console.log('     ENGLISH READER - AUDITOR');
console.log('====================================\n');

console.log(`Palavras: ${wordsNode.properties.length}`);
console.log(`Expressões: ${expressionsNode.properties.length}`);
console.log(`Histórias: ${storiesNode.elements.length}`);

// Obter as chaves dos dicionários
function getDictionaryKeys(node) {
    return new Set(
        node.properties
            .filter(ts.isPropertyAssignment)
            .map(property => property.name.text)
    );
}

const wordKeys = getDictionaryKeys(wordsNode);
const expressionKeys = getDictionaryKeys(expressionsNode);

// Obter uma propriedade de uma história
function getProperty(node, name) {
    const property = node.properties.find(
        property =>
            ts.isPropertyAssignment(property) &&
            property.name.text === name
    );

    return property?.initializer;
}

// Obter uma lista de textos
function getStringArray(node) {
    if (!node || !ts.isArrayLiteralExpression(node)) {
        return [];
    }

    return node.elements
        .filter(ts.isStringLiteral)
        .map(element => element.text);
}

// Contadores de problemas
let missingWords = 0;
let missingExpressions = 0;

console.log('\n------------------------------------');
console.log('VERIFICAÇÃO DE REFERÊNCIAS');
console.log('------------------------------------');

// Percorrer todas as histórias
for (const story of storiesNode.elements) {
    if (!ts.isObjectLiteralExpression(story)) continue;

    const title = getProperty(story, 'title')?.text;

    const storyWords = getStringArray(
        getProperty(story, 'words')
    );

    const storyExpressions = getStringArray(
        getProperty(story, 'expressions')
    );

    // Verificar palavras
    for (const word of storyWords) {
        if (!wordKeys.has(word)) {
            console.log(
                `ERRO | ${title} | Palavra inexistente: ${word}`
            );

            missingWords++;
        }
    }

    // Verificar expressões
    for (const expression of storyExpressions) {
        if (!expressionKeys.has(expression)) {
            console.log(
                `ERRO | ${title} | Expressão inexistente: ${expression}`
            );

            missingExpressions++;
        }
    }
}

// Resultado da verificação
console.log(`\nPalavras inexistentes: ${missingWords}`);
console.log(`Expressões inexistentes: ${missingExpressions}`);

if (missingWords === 0 && missingExpressions === 0) {
    console.log('\nTodas as referências estão corretas.');
}

console.log('\n====================================\n');

// Normalizar textos para comparação
function normalizeText(text) {
    return text
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
}

// Escapar caracteres especiais
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Verificar palavras ou expressões completas
function containsTerm(paragraphs, term) {
    const normalizedTerm = normalizeText(term);

    const pattern = new RegExp(
        `\\b${escapeRegex(normalizedTerm)}\\b`
    );

    return paragraphs.some(paragraph =>
        pattern.test(normalizeText(paragraph))
    );
}

// Gerar possíveis variações gramaticais
function generateVariations(word) {
    const variations = new Set();

    variations.add(word + 's');
    variations.add(word + 'es');
    variations.add(word + 'ed');
    variations.add(word + 'ing');

    if (word.endsWith('e')) {
        variations.add(word + 'd');
        variations.add(word.slice(0, -1) + 'ing');
    }

    if (word.endsWith('y')) {
        variations.add(word.slice(0, -1) + 'ies');
        variations.add(word.slice(0, -1) + 'ied');
    }

    if (
        /[^aeiou][aeiou][bcdfghjklmnpqrstvwxyz]$/.test(word)
    ) {
        const lastLetter = word.slice(-1);

        variations.add(word + lastLetter + 'ing');
        variations.add(word + lastLetter + 'ed');
    }

    return [...variations];
}

// Procurar variações no texto
function findVariations(paragraphs, term) {
    const parts = normalizeText(term).split(' ');
    const matches = new Set();

    for (let index = 0; index < parts.length; index++) {
        const variations = generateVariations(parts[index]);

        for (const variation of variations) {
            const candidate = [...parts];

            candidate[index] = variation;

            const candidateText = candidate.join(' ');

            if (containsTerm(paragraphs, candidateText)) {
                matches.add(candidateText);
            }
        }
    }

    return [...matches];
}

// Contadores de ausência
let unusedWords = 0;
let unusedExpressions = 0;
let wordVariations = 0;
let expressionVariations = 0;

console.log('\n------------------------------------');
console.log('VERIFICAÇÃO DE CONTEÚDO');
console.log('------------------------------------');

for (const story of storiesNode.elements) {
    if (!ts.isObjectLiteralExpression(story)) continue;

    const title = getProperty(story, 'title')?.text;

    const storyWords = getStringArray(
        getProperty(story, 'words')
    );

    const storyExpressions = getStringArray(
        getProperty(story, 'expressions')
    );

    const paragraphs = getStringArray(
        getProperty(story, 'paragraphs')
    );

    const absentWords = [];
    const absentExpressions = [];
    const possibleVariations = [];

    // Verificar palavras
    for (const word of storyWords) {
        if (containsTerm(paragraphs, word)) continue;

        const variations = findVariations(paragraphs, word);

        if (variations.length > 0) {
            possibleVariations.push(
                `${word} → ${variations.join(', ')}`
            );

            wordVariations++;
        } else {
            absentWords.push(word);
            unusedWords++;
        }
    }

    // Verificar expressões
    for (const expression of storyExpressions) {
        if (containsTerm(paragraphs, expression)) continue;

        const variations = findVariations(
            paragraphs,
            expression
        );

        if (variations.length > 0) {
            possibleVariations.push(
                `${expression} → ${variations.join(', ')}`
            );

            expressionVariations++;
        } else {
            absentExpressions.push(expression);
            unusedExpressions++;
        }
    }

    // Exibir resultados da história
    if (
        absentWords.length > 0 ||
        absentExpressions.length > 0 ||
        possibleVariations.length > 0
    ) {
        console.log(`\nHISTÓRIA: ${title}`);

        if (possibleVariations.length > 0) {
            console.log('  Possíveis variações:');

            for (const variation of possibleVariations) {
                console.log(`    ${variation}`);
            }
        }

        if (absentWords.length > 0) {
            console.log(
                `  Palavras ausentes: ${absentWords.join(', ')}`
            );
        }

        if (absentExpressions.length > 0) {
            console.log(
                `  Expressões ausentes: ${absentExpressions.join(', ')}`
            );
        }
    }
}

// Resumo geral
console.log('\n------------------------------------');
console.log('RESUMO DE CONTEÚDO');
console.log('------------------------------------');

console.log(`Palavras ausentes: ${unusedWords}`);
console.log(`Expressões ausentes: ${unusedExpressions}`);
console.log(`Variações de palavras: ${wordVariations}`);
console.log(`Variações de expressões: ${expressionVariations}`);

const totalIssues =
    unusedWords +
    unusedExpressions +
    wordVariations +
    expressionVariations;

console.log(`\nTotal de pendências: ${totalIssues}`);

if (totalIssues === 0) {
    console.log('\nNenhuma ausência detectada.');
}

console.log('\n====================================\n');

// Verificação de duplicações
console.log('\n------------------------------------');
console.log('VERIFICAÇÃO DE DUPLICAÇÕES');
console.log('------------------------------------');

let duplicateCount = 0;

function findDuplicates(items) {
    const seen = new Set();
    const duplicates = new Set();

    for (const item of items) {
        const normalized = normalizeText(item);

        if (seen.has(normalized)) {
            duplicates.add(normalized);
        }

        seen.add(normalized);
    }

    return [...duplicates];
}

function reportDuplicates(label, items) {
    const duplicates = findDuplicates(items);

    if (duplicates.length > 0) {
        console.log(`\n${label}:`);

        for (const duplicate of duplicates) {
            console.log(`  Duplicado: ${duplicate}`);
            duplicateCount++;
        }
    }
}

// Palavras do dicionário
const allWordKeys = wordsNode.properties
    .filter(ts.isPropertyAssignment)
    .map(property => property.name.text);

reportDuplicates(
    'Palavras duplicadas no dicionário',
    allWordKeys
);

// Expressões do dicionário
const allExpressionKeys = expressionsNode.properties
    .filter(ts.isPropertyAssignment)
    .map(property => property.name.text);

reportDuplicates(
    'Expressões duplicadas no dicionário',
    allExpressionKeys
);

// Identificadores das histórias
const storyIds = [];

for (const story of storiesNode.elements) {
    if (!ts.isObjectLiteralExpression(story)) continue;

    const id = getProperty(story, 'id')?.text;
    const title = getProperty(story, 'title')?.text;

    if (id) {
        storyIds.push(id);
    }

    const storyWords = getStringArray(
        getProperty(story, 'words')
    );

    const storyExpressions = getStringArray(
        getProperty(story, 'expressions')
    );

    reportDuplicates(
        `Palavras repetidas em ${title}`,
        storyWords
    );

    reportDuplicates(
        `Expressões repetidas em ${title}`,
        storyExpressions
    );
}

reportDuplicates(
    'Identificadores de histórias duplicados',
    storyIds
);

console.log(`\nTotal de duplicações: ${duplicateCount}`);

if (duplicateCount === 0) {
    console.log('Nenhuma duplicação encontrada.');
}

console.log('\n====================================\n');

// Verificação de campos obrigatórios
console.log('\n------------------------------------');
console.log('VERIFICAÇÃO DE CAMPOS OBRIGATÓRIOS');
console.log('------------------------------------');

let emptyFieldCount = 0;

// Verificar se um campo contém texto válido
function isValidText(node) {
    return (
        node &&
        ts.isStringLiteralLike(node) &&
        node.text.trim().length > 0
    );
}

// Verificar campos de um objeto
function checkRequiredFields(node, fields, label) {
    for (const field of fields) {
        const value = getProperty(node, field);

        if (!isValidText(value)) {
            console.log(
                `ERRO | ${label} | Campo vazio ou inválido: ${field}`
            );

            emptyFieldCount++;
        }
    }
}

// Verificar os dicionários
function checkDictionaryFields(node, fields, type) {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) continue;

        const key = property.name.text;
        const entry = property.initializer;

        if (!ts.isObjectLiteralExpression(entry)) {
            console.log(
                `ERRO | ${type}: ${key} | Estrutura inválida`
            );

            emptyFieldCount++;
            continue;
        }

        checkRequiredFields(
            entry,
            fields,
            `${type}: ${key}`
        );
    }
}

// Verificar palavras
checkDictionaryFields(
    wordsNode,
    ['word', 'meaning', 'pronunciation', 'example'],
    'Palavra'
);

// Verificar expressões
checkDictionaryFields(
    expressionsNode,
    ['phrase', 'meaning', 'pronunciation', 'example'],
    'Expressão'
);

// Verificar histórias
for (const [index, story] of storiesNode.elements.entries()) {
    if (!ts.isObjectLiteralExpression(story)) {
        console.log(
            `ERRO | História ${index + 1} | Estrutura inválida`
        );

        emptyFieldCount++;
        continue;
    }

    const title =
        getProperty(story, 'title')?.text ||
        `História ${index + 1}`;

    checkRequiredFields(
        story,
        ['id', 'title', 'level'],
        `História: ${title}`
    );

    const paragraphsNode = getProperty(
        story,
        'paragraphs'
    );

    if (
        !paragraphsNode ||
        !ts.isArrayLiteralExpression(paragraphsNode) ||
        paragraphsNode.elements.length === 0
    ) {
        console.log(
            `ERRO | ${title} | História sem parágrafos válidos`
        );

        emptyFieldCount++;
        continue;
    }

    paragraphsNode.elements.forEach((paragraph, i) => {
        if (!isValidText(paragraph)) {
            console.log(
                `ERRO | ${title} | Parágrafo ${i + 1} vazio ou inválido`
            );

            emptyFieldCount++;
        }
    });
}

// Resultado da verificação
console.log(
    `\nTotal de campos ou estruturas inválidas: ${emptyFieldCount}`
);

if (emptyFieldCount === 0) {
    console.log('Todos os campos verificados estão preenchidos.');
}

console.log('\n====================================\n');

// Validação dos exercícios de compreensão
console.log('\n------------------------------------');
console.log('VERIFICAÇÃO DE EXERCÍCIOS');
console.log('------------------------------------');

let exerciseErrors = 0;
let totalQuestions = 0;
let totalOptions = 0;
let validQuestions = 0;

const expectedOptions = 4;

function reportExerciseError(label, message) {
    console.log(`ERRO | ${label} | ${message}`);
    exerciseErrors++;
}

for (const story of storiesNode.elements) {
    if (!ts.isObjectLiteralExpression(story)) continue;

    const title =
        getProperty(story, 'title')?.text ||
        'História sem título';

    const questionsNode = getProperty(
        story,
        'comprehensionQuestions'
    );

    if (
        !questionsNode ||
        !ts.isArrayLiteralExpression(questionsNode) ||
        questionsNode.elements.length === 0
    ) {
        reportExerciseError(
            title,
            'História sem exercícios válidos'
        );

        continue;
    }

    const seenQuestions = new Set();

    for (const [index, questionNode] of
        questionsNode.elements.entries()) {

        totalQuestions++;

        const label = `${title} | Questão ${index + 1}`;
        const errorsBefore = exerciseErrors;

        if (!ts.isObjectLiteralExpression(questionNode)) {
            reportExerciseError(
                label,
                'Estrutura de questão inválida'
            );

            continue;
        }

        const question = getProperty(
            questionNode,
            'question'
        );

        const correctAnswer = getProperty(
            questionNode,
            'correctAnswer'
        );

        const explanation = getProperty(
            questionNode,
            'explanation'
        );

        const optionsNode = getProperty(
            questionNode,
            'options'
        );

        // Verificar pergunta
        if (!isValidText(question)) {
            reportExerciseError(
                label,
                'Pergunta vazia ou inválida'
            );
        } else {
            const normalizedQuestion = normalizeText(
                question.text
            );

            if (seenQuestions.has(normalizedQuestion)) {
                reportExerciseError(
                    label,
                    'Pergunta duplicada na história'
                );
            }

            seenQuestions.add(normalizedQuestion);
        }

        // Verificar resposta correta
        if (!isValidText(correctAnswer)) {
            reportExerciseError(
                label,
                'Resposta correta vazia ou inválida'
            );
        }

        // Verificar explicação
        if (!isValidText(explanation)) {
            reportExerciseError(
                label,
                'Explicação vazia ou inválida'
            );
        }

        // Verificar estrutura das alternativas
        if (
            !optionsNode ||
            !ts.isArrayLiteralExpression(optionsNode)
        ) {
            reportExerciseError(
                label,
                'Lista de alternativas inexistente ou inválida'
            );

            continue;
        }

        const options = optionsNode.elements;

        totalOptions += options.length;

        // Verificar quantidade de alternativas
        if (options.length !== expectedOptions) {
            reportExerciseError(
                label,
                `Esperadas ${expectedOptions} alternativas, encontradas ${options.length}`
            );
        }

        const validOptions = [];

        // Verificar alternativas individualmente
        options.forEach((option, optionIndex) => {
            if (!isValidText(option)) {
                reportExerciseError(
                    label,
                    `Alternativa ${optionIndex + 1} vazia ou inválida`
                );
            } else {
                validOptions.push(option.text);
            }
        });

        // Verificar alternativas duplicadas
        const duplicateOptions = findDuplicates(
            validOptions
        );

        for (const duplicate of duplicateOptions) {
            reportExerciseError(
                label,
                `Alternativa duplicada: ${duplicate}`
            );
        }

        // Verificar se a resposta correta existe
        // exatamente como cadastrada nas alternativas
        if (
            isValidText(correctAnswer) &&
            !validOptions.includes(correctAnswer.text)
        ) {
            reportExerciseError(
                label,
                `Resposta correta ausente: ${correctAnswer.text}`
            );
        }

        // Contabilizar questões sem problemas
        if (exerciseErrors === errorsBefore) {
            validQuestions++;
        }
    }
}

// Resumo dos exercícios
console.log('\n------------------------------------');
console.log('RESUMO DOS EXERCÍCIOS');
console.log('------------------------------------');

console.log(`Questões analisadas: ${totalQuestions}`);
console.log(`Alternativas analisadas: ${totalOptions}`);
console.log(`Questões válidas: ${validQuestions}`);
console.log(`Problemas encontrados: ${exerciseErrors}`);

if (exerciseErrors === 0) {
    console.log(
        '\nTodos os exercícios passaram na verificação estrutural.'
    );
}

console.log('\n====================================\n');

// Verificação dos níveis de inglês
console.log('\n------------------------------------');
console.log('VERIFICAÇÃO DE NÍVEIS');
console.log('------------------------------------');

const validLevels = [
    'A1',
    'A2',
    'B1',
    'B2',
    'C1',
    'C2'
];

let invalidLevels = 0;

const levelStats = {};

for (const level of validLevels) {
    levelStats[level] = {
        stories: 0,
        questions: 0,
        totalWords: 0
    };
}

// Contar palavras dos textos
function countTextWords(paragraphs) {
    return paragraphs.reduce((total, paragraph) => {
        const matches = paragraph.match(
            /[a-zA-Z]+(?:['’-][a-zA-Z]+)*/g
        );

        return total + (matches?.length ?? 0);
    }, 0);
}

// Analisar as histórias
for (const story of storiesNode.elements) {
    if (!ts.isObjectLiteralExpression(story)) continue;

    const title =
        getProperty(story, 'title')?.text ||
        'História sem título';

    const level = getProperty(story, 'level')?.text;

    if (!validLevels.includes(level)) {
        console.log(
            `ERRO | ${title} | Nível inválido: ${level}`
        );

        invalidLevels++;
        continue;
    }

    const paragraphs = getStringArray(
        getProperty(story, 'paragraphs')
    );

    const questionsNode = getProperty(
        story,
        'comprehensionQuestions'
    );

    const questionCount =
        questionsNode &&
            ts.isArrayLiteralExpression(questionsNode)
            ? questionsNode.elements.length
            : 0;

    const wordCount = countTextWords(paragraphs);

    levelStats[level].stories++;
    levelStats[level].questions += questionCount;
    levelStats[level].totalWords += wordCount;
}

// Exibir estatísticas
for (const level of validLevels) {
    const stats = levelStats[level];

    const averageWords = stats.stories > 0
        ? (stats.totalWords / stats.stories).toFixed(1)
        : '0';

    console.log(`\nNÍVEL ${level}`);
    console.log(`  Histórias: ${stats.stories}`);
    console.log(`  Questões: ${stats.questions}`);
    console.log(`  Palavras nos textos: ${stats.totalWords}`);
    console.log(`  Média por história: ${averageWords}`);
}

console.log('\n------------------------------------');
console.log(`Níveis inválidos: ${invalidLevels}`);

if (invalidLevels === 0) {
    console.log(
        'Todas as histórias possuem níveis válidos.'
    );
}

console.log('\n====================================\n');

// Verificação de sobreposição
console.log('\n------------------------------------');
console.log('VERIFICAÇÃO DE SOBREPOSIÇÕES');
console.log('------------------------------------');

let overlapCount = 0;

for (const story of storiesNode.elements) {
    if (!ts.isObjectLiteralExpression(story)) continue;

    const title =
        getProperty(story, 'title')?.text ||
        'História sem título';

    const storyWords = getStringArray(
        getProperty(story, 'words')
    );

    const storyExpressions = getStringArray(
        getProperty(story, 'expressions')
    )
        .map(normalizeText)
        .filter(expression => expressionKeys.has(expression))
        .sort((a, b) => b.length - a.length);

    const paragraphs = getStringArray(
        getProperty(story, 'paragraphs')
    );

    if (storyExpressions.length === 0) continue;

    const expressionPatterns = storyExpressions.map(
        expression =>
            expression
                .split(/\s+/)
                .map(escapeRegex)
                .join('\\s+')
    );

    const wordPatterns = storyWords.map(escapeRegex);

    const clickablePattern = [
        ...expressionPatterns,
        ...wordPatterns
    ].join('|');

    const pattern = new RegExp(
        `\\b(?:${clickablePattern})\\b[.,!?;:]*`,
        'gi'
    );

    const individualWords = new Set();
    const coveredWords = new Map();

    // Simular o reconhecimento do aplicativo
    for (const paragraph of paragraphs) {
        for (const match of paragraph.matchAll(pattern)) {
            const matchedText = normalizeText(
                match[0].replace(/[.,!?;:]+$/, '')
            );

            if (storyExpressions.includes(matchedText)) {
                for (const word of storyWords) {
                    if (containsTerm([matchedText], word)) {
                        if (!coveredWords.has(word)) {
                            coveredWords.set(word, new Set());
                        }

                        coveredWords.get(word).add(matchedText);
                    }
                }
            } else if (
                storyWords.includes(matchedText) &&
                wordKeys.has(matchedText)
            ) {
                individualWords.add(matchedText);
            }
        }
    }

    const overlaps = [];

    for (const [word, expressions] of coveredWords) {
        if (!individualWords.has(word)) {
            overlaps.push(
                `${word} → ${[...expressions].join(', ')}`
            );

            overlapCount++;
        }
    }

    if (overlaps.length > 0) {
        console.log(`\nHISTÓRIA: ${title}`);
        console.log('  Palavras apenas dentro de expressões:');

        for (const overlap of overlaps) {
            console.log(`    ${overlap}`);
        }
    }
}

console.log('\n------------------------------------');
console.log(`Total de sobreposições: ${overlapCount}`);

if (overlapCount === 0) {
    console.log('Nenhuma sobreposição encontrada.');
}

console.log('\n====================================\n');

// Verificação de problemas de codificação
console.log('\n------------------------------------');
console.log('VERIFICAÇÃO DE CODIFICAÇÃO');
console.log('------------------------------------');

let encodingIssues = 0;

// Padrões comuns de caracteres corrompidos
const encodingPatterns = [
    {
        pattern: /\uFFFD/,
        description: 'Caractere de substituição inválido'
    },
    {
        pattern: /Ã[\u0080-\u00BF]/,
        description: 'Possível acentuação corrompida'
    },
    {
        pattern: /Â[\u0080-\u00BF]/,
        description: 'Possível caractere UTF-8 corrompido'
    },
    {
        pattern: /â€[™˜œž“”¦]/,
        description: 'Possível pontuação corrompida'
    },
    {
        pattern: /ðŸ/,
        description: 'Possível emoji corrompido'
    }
];

// Separar o arquivo por linhas
const sourceLines = sourceCode.split(/\r?\n/);

// Examinar cada linha
sourceLines.forEach((line, index) => {
    for (const check of encodingPatterns) {
        if (check.pattern.test(line)) {
            encodingIssues++;

            console.log(
                `\nAVISO | Linha ${index + 1}`
            );

            console.log(
                `  Motivo: ${check.description}`
            );

            console.log(
                `  Conteúdo: ${line.trim().slice(0, 150)}`
            );
        }
    }
});

// Resultado da verificação
console.log(
    `\nPossíveis problemas de codificação: ${encodingIssues}`
);

if (encodingIssues === 0) {
    console.log(
        'Nenhum padrão conhecido de corrupção encontrado.'
    );
}

console.log('\n====================================\n');

// ==========================================
// RELATÓRIO GERAL DO AUDITOR
// ==========================================

const totalStructuralErrors =
    missingWords +
    missingExpressions +
    duplicateCount +
    emptyFieldCount +
    exerciseErrors +
    invalidLevels;

const totalWarnings =
    unusedWords +
    unusedExpressions +
    wordVariations +
    expressionVariations +
    encodingIssues;

const totalInformation = overlapCount;

const totalStoryWords = Object.values(levelStats)
    .reduce((total, stats) => total + stats.totalWords, 0);

console.log('\n');
console.log('==========================================');
console.log('       ENGLISH READER - RELATÓRIO FINAL');
console.log('==========================================');

console.log('\nINVENTÁRIO DE CONTEÚDO');
console.log('------------------------------------------');

console.log(`Palavras: ${wordsNode.properties.length}`);
console.log(`Expressões: ${expressionsNode.properties.length}`);
console.log(`Histórias: ${storiesNode.elements.length}`);
console.log(`Palavras nos textos: ${totalStoryWords}`);
console.log(`Exercícios: ${totalQuestions}`);
console.log(`Alternativas: ${totalOptions}`);

console.log('\nERROS ESTRUTURAIS');
console.log('------------------------------------------');

console.log(`Palavras inexistentes: ${missingWords}`);
console.log(`Expressões inexistentes: ${missingExpressions}`);
console.log(`Duplicações: ${duplicateCount}`);
console.log(`Campos inválidos: ${emptyFieldCount}`);
console.log(`Problemas nos exercícios: ${exerciseErrors}`);
console.log(`Níveis inválidos: ${invalidLevels}`);

console.log('\nAVISOS');
console.log('------------------------------------------');

console.log(`Palavras ausentes: ${unusedWords}`);
console.log(`Expressões ausentes: ${unusedExpressions}`);
console.log(`Variações de palavras: ${wordVariations}`);
console.log(`Variações de expressões: ${expressionVariations}`);
console.log(`Possíveis erros de codificação: ${encodingIssues}`);

console.log('\nINFORMAÇÕES');
console.log('------------------------------------------');

console.log(`Sobreposições: ${overlapCount}`);

console.log('\n==========================================');
console.log('                RESULTADO');
console.log('==========================================');

console.log(`🔴 Erros estruturais: ${totalStructuralErrors}`);
console.log(`🟡 Avisos: ${totalWarnings}`);
console.log(`🔵 Informações: ${totalInformation}`);

if (totalStructuralErrors > 0) {
    console.log('\n❌ AUDITORIA REPROVADA');
    console.log('Existem erros estruturais que precisam de correção.');

    process.exitCode = 1;

} else if (totalWarnings > 0) {
    console.log('\n⚠️ AUDITORIA APROVADA COM AVISOS');
    console.log('Nenhum erro estrutural detectado.');
    console.log('Existem pendências para revisão manual.');

} else {
    console.log('\n✅ AUDITORIA APROVADA');
    console.log('Nenhum erro ou aviso detectado.');
}

console.log('\n==========================================');
console.log('           FIM DA AUDITORIA');
console.log('==========================================\n');