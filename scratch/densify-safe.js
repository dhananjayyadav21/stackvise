const fs = require('fs');
const path = require('path');

const walk = (dir) => {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach((file) => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
            results.push(file);
        }
    });
    return results;
};

const textMap = {
    'text-3xl': 'text-2xl',
    'text-2xl': 'text-xl',
    'text-xl': 'text-lg',
    'text-lg': 'text-base',
    'text-base': 'text-sm',
    'text-sm': 'text-xs',
    'text-xs': 'text-[10px]',
    'text-[10px]': 'text-[9px]'
};

const paddingMap = {
    'p-8': 'p-6',
    'p-6': 'p-4',
    'p-5': 'p-4'
};

const roundedMap = {
    'rounded-3xl': 'rounded-xl',
    'rounded-2xl': 'rounded-xl'
};

const dirs = ['./app/(app)', './components'];
let modifiedCount = 0;

dirs.forEach(dir => {
    if (!fs.existsSync(dir)) return;
    const files = walk(dir);
    files.forEach(file => {
        let content = fs.readFileSync(file, 'utf8');
        let initialContent = content;

        content = content
            .replace(/\b(text-3xl|text-2xl|text-xl|text-lg|text-base|text-sm|text-xs|text-\[10px\])\b/g, match => {
                return textMap[match] || match;
            })
            .replace(/\b(p-8|p-6|p-5)\b/g, match => {
                return paddingMap[match] || match;
            })
            .replace(/\b(rounded-3xl|rounded-2xl)\b/g, match => {
                return roundedMap[match] || match;
            })
            .replace(/\bpx-6 py-4\b/g, 'px-4 py-3');

        if (content !== initialContent) {
            fs.writeFileSync(file, content, 'utf8');
            modifiedCount++;
            console.log(`Updated ${file}`);
        }
    });
});

console.log(`Finished updating ${modifiedCount} files.`);
