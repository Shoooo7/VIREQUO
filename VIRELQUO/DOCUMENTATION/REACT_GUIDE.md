# React

**Компонент** — функция, возвращающая разметку. `<WorkCard work={work} />`: `work` — это проп (входные данные).

**Состояние**: `const [mood, setMood] = useState("mysterious")`. Вызов `setMood` перерисовывает компонент.

**Эффект**: `useEffect(() => markViewed(work), [work.id])` — действие после отрисовки, когда меняется `work.id`.

**Контекст** — общие данные без передачи через пропы: `useI18n()` (язык), `useAuth()` (пользователь).

**Общее хранилище**: `useStore()` читает данные, функции из `hooks/store.ts` меняют. Не изменяйте `data.favorites.push(...)` напрямую — экран не обновится.

**Списки**: у каждого элемента нужен уникальный `key`.

Пример нового компонента `components/ui/Year.tsx`:
```tsx
export function Year({ value }: { value: number }) {
  return <span className="text-accent">{value}</span>;
}
```
Использование: `<Year value={work.year} />`.
