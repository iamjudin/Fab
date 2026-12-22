// Optional plain-browser projection. All labels are untrusted text.
function renderFabFlow(panel, {scenario, current, previous, actions = [], outcomes = [], summary}) {
  const doc = panel.ownerDocument
  const root = doc.createElement('section')
  root.className = 'fab-flow'
  function add(parent, tag, value) {
    if (typeof value !== 'string' || !value.trim()) throw Error('Expected a nonempty flow label')
    const node = doc.createElement(tag)
    node.textContent = value
    parent.append(node)
    return node
  }
  add(root, 'small', scenario)
  if (previous) add(root, 'p', previous + ' ↓')
  add(root, 'h2', current).setAttribute('aria-current', 'step')
  for (const [kind, items] of [['actions', actions], ['outcomes', outcomes]]) {
    if (!items.length) continue
    const list = doc.createElement('ul')
    list.className = 'fab-flow-' + kind
    for (const item of items) {
      const row = doc.createElement('li')
      const disabled = kind === 'actions' && item.enabled === false
      row.className = disabled ? 'fab-flow-unavailable' : 'fab-flow-transition'
      add(row, 'strong', item.label)
      row.append(disabled ? ' · ' : ' → ')
      add(row, 'span', disabled ? item.reason : item.target)
      list.append(row)
    }
    root.append(list)
  }
  if (summary) add(root, 'p', summary)
  panel.replaceChildren(root)
}
