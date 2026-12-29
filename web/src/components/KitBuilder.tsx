import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui';
import { money } from '../lib/format';

export const KIT_QTY = 10;
export interface KitCategory { name: string; items: string[] }

/**
 * Montagem do kit: 10 marmitas do mesmo tamanho, uma de cada vez.
 * Em cada marmita a pessoa marca quantos itens quiser de cada categoria (sem limite; pode ser só arroz e legumes).
 */
export default function KitBuilder({ categories, sizes, onAdd }: {
  categories: KitCategory[];
  sizes: { name: string; priceCents: number }[];
  onAdd: (size: string, marmitas: string[][]) => void;
}) {
  const [size, setSize] = useState(sizes[0]?.name ?? '');
  const [marmitas, setMarmitas] = useState<string[][]>(() => Array.from({ length: KIT_QTY }, () => []));
  const [at, setAt] = useState(0);
  const [erro, setErro] = useState<string | null>(null);
  const cur = marmitas[at];
  const preco = sizes.find((s) => s.name === size)?.priceCents ?? 0;
  const vazias = marmitas.map((m, i) => (m.length === 0 ? i + 1 : 0)).filter(Boolean);

  const toggle = (item: string) => setMarmitas((ms) => ms.map((m, j) => (j !== at ? m : m.includes(item) ? m.filter((x) => x !== item) : [...m, item])));
  const limpar = () => setMarmitas((ms) => ms.map((m, j) => (j === at ? [] : m)));

  const enviar = () => {
    if (!size) { setErro('Escolha o tamanho do kit.'); return; }
    if (vazias.length) { setErro(`Falta montar a(s) marmita(s): ${vazias.join(', ')}.`); return; }
    setErro(null);
    onAdd(size, marmitas);
    setMarmitas(Array.from({ length: KIT_QTY }, () => []));
    setAt(0);
  };

  return (
    <div className="mb-4 rounded-lg border-2 border-amber-400 bg-amber-50/40 p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-amber-900">Tamanho do kit:</span>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Tamanho do kit">
          {sizes.map((s) => (
            <button key={s.name} type="button" role="radio" aria-checked={size === s.name} onClick={() => setSize(s.name)}
              className={`rounded-lg border-2 px-3 py-1.5 text-sm font-bold ${size === s.name ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>
              {s.name}<span className="ml-1 text-xs font-medium opacity-85">{money(s.priceCents)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Escolher a marmita do kit">
        <button type="button" aria-label="Marmita anterior" disabled={at === 0} onClick={() => setAt(at - 1)} className="rounded-md p-1 disabled:opacity-30"><ChevronLeft className="h-5 w-5" /></button>
        {marmitas.map((m, i) => (
          <button key={i} type="button" aria-label={`Marmita ${i + 1}${m.length ? ' (montada)' : ' (vazia)'}`} aria-pressed={i === at} onClick={() => setAt(i)}
            className={`h-9 w-9 rounded-full border-2 text-sm font-bold ${i === at ? 'border-brand-500 bg-brand-500 text-white' : m.length ? 'border-green-600 bg-green-50 text-green-800' : 'border-slate-300 bg-white text-slate-600'}`}>
            {i + 1}
          </button>
        ))}
        <button type="button" aria-label="Próxima marmita" disabled={at === KIT_QTY - 1} onClick={() => setAt(at + 1)} className="rounded-md p-1 disabled:opacity-30"><ChevronRight className="h-5 w-5" /></button>
      </div>

      <p className="mb-2 text-sm font-semibold text-slate-800">
        Marmita {at + 1} de {KIT_QTY}: <span className="font-normal text-slate-600">{cur.length ? cur.join(' + ') : 'nenhum item escolhido ainda'}</span>
      </p>

      <div className="space-y-2">
        {categories.map((c) => (
          <div key={c.name}>
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">{c.name}</p>
            <div className="flex flex-wrap gap-1.5">
              {c.items.map((it) => {
                const on = cur.includes(it);
                return (
                  <button key={it} type="button" aria-pressed={on} onClick={() => toggle(it)}
                    className={`rounded-full border-2 px-3 py-1.5 text-sm font-semibold ${on ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}>
                    {on ? '✔ ' : ''}{it}
                  </button>
                );
              })}
              {!c.items.length && <span className="text-xs text-slate-400">Sem itens nesta categoria (cadastre em Configurações).</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={limpar} disabled={!cur.length} className="text-xs font-semibold text-slate-600 underline disabled:opacity-40">Limpar esta marmita</button>
        <span className="text-xs text-slate-500">Valor do kit: {KIT_QTY} × {money(preco)} = <strong>{money(preco * KIT_QTY)}</strong> + 1 de cortesia (R$ 0,00)</span>
      </div>
      {erro && <p className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      <Button type="button" className="mt-3 w-full py-2.5!" onClick={enviar}>Colocar o kit no pedido</Button>
    </div>
  );
}
