"""Assemble dist/index.html from src/: shell.html + styles.css + every JS module in one <script> block.

Order matters only for top-level statements (event listeners, injected styles, the final boot.js);
function declarations are hoisted across the whole block, so each name must be defined exactly once.
"""
import os, re, subprocess, tempfile
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
MODULES = [
    'core.js',       # app shell: state, render/renderNav/renderSeg, toasts, legacy workout
    'data.js',       # home object, localStorage + claude db sync, homeMut
    'tasks.js',      # tasks: status, rows, views, form, free talk
    'money.js',      # budget cycles, expenses, receipts
    'shop.js',       # wish list, shopping + stock
    'planner.js',    # day types, schedule, placing tasks, dictation
    'assistant.js',  # assistant, salary/net, daily timeline
    'home.js',       # home tab + budget chart
    'sport.js',      # 10K run, climbing
    'formfix.js',
    'bank.js',       # task bank
    'cal.js',        # drag timeline
    'plan2.js',      # places & trips, checklist, workday, drag from bank
    'strength.js',   # strength training: map, character page
    'boot.js',       # first render + connect to claude (must stay last)
]
def rd(n): return open(os.path.join(SRC, n), encoding='utf-8').read()

shell = rd('shell.html')
js = '\n'.join(rd(m) for m in MODULES)
assert shell.count('{{CSS}}') == 1 and shell.count('{{JS}}') == 1
h = shell.replace('{{CSS}}', rd('styles.css')).replace('{{JS}}', js)

# every function name defined once (a later definition would silently replace an earlier one)
names = re.findall(r'^(?:async )?function ([A-Za-z0-9_$]+)\s*\(', js, re.M)
names += re.findall(r'^([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:async\s*)?function\b', js, re.M)
dups = sorted({n for n in names if names.count(n) > 1})

os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
open(os.path.join(ROOT, 'dist', 'index.html'), 'w', encoding='utf-8').write(h)

f = os.path.join(tempfile.mkdtemp(), 'app.js'); open(f, 'w', encoding='utf-8').write(js)
err = subprocess.run(['node', '--check', f], capture_output=True, text=True).stderr
print('script:', err[:400] or 'ok')
print('duplicate functions:', ', '.join(dups) or 'none')
raise SystemExit(0 if not err and not dups else 1)
