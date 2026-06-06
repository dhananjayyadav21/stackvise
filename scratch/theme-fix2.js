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

const replacements = [
    { regex: /(?<!dark:)bg-slate-900/g, replacement: "bg-white dark:bg-slate-900" },
    { regex: /(?<!dark:)bg-slate-950/g, replacement: "bg-slate-50 dark:bg-slate-950" },
    { regex: /(?<!dark:)border-slate-800/g, replacement: "border-slate-200 dark:border-slate-800" },
    { regex: /(?<!dark:)text-slate-400/g, replacement: "text-slate-500 dark:text-slate-400" },
    { regex: /(?<!dark:)text-slate-300/g, replacement: "text-slate-700 dark:text-slate-300" },
    { regex: /(?<!dark:)text-slate-100/g, replacement: "text-slate-900 dark:text-slate-100" },
    { regex: /(?<!dark:)bg-\[\#0B132B\]/g, replacement: "bg-slate-50 dark:bg-[#0B132B]" }
];

const files = walk('./app');
let modifiedCount = 0;

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let modified = false;
    
    replacements.forEach(({regex, replacement}) => {
        if (regex.test(content)) {
            content = content.replace(regex, replacement);
            modified = true;
        }
    });

    if (modified) {
        fs.writeFileSync(file, content, 'utf8');
        modifiedCount++;
        console.log(`Updated ${file}`);
    }
});

console.log(`Finished updating ${modifiedCount} files.`);
