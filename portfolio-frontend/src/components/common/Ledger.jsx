import './Ledger.css'

/**
 * Registre chronologique : une date/période à gauche, le détail à droite.
 * items : [{ key, aside, title, subtitle?, text?, tags? }]
 */
export default function Ledger({ items }) {
  return (
    <ol className="ledger">
      {items.map((item) => (
        <li className="ledger__row" key={item.key} data-reveal="up">
          <div className="ledger__aside">{item.aside}</div>
          <div className="ledger__body">
            <h3 className="ledger__title">{item.title}</h3>
            {item.subtitle && <p className="ledger__subtitle">{item.subtitle}</p>}
            {item.text && <p className="ledger__text">{item.text}</p>}
            {item.tags?.length > 0 && (
              <ul className="chip-list ledger__tags">
                {item.tags.map((tag) => (
                  <li className="chip" key={tag}>
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
