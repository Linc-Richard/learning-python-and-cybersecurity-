import CodeBlock from './CodeBlock'

/**
 * Renders the portable content blocks of a lesson:
 *   { t: 'p' }, { t: 'code' }, { t: 'list' }, { t: 'note' }
 */
export default function ContentBlocks({ blocks }) {
  if (!blocks || blocks.length === 0) return null

  return blocks.map((block, index) => {
    switch (block.t) {
      case 'p':
        return (
          <p key={index} className="lesson-p">
            {block.text}
          </p>
        )
      case 'code':
        return <CodeBlock key={index} code={block.code} output={block.output} title={block.title} />
      case 'list':
        return (
          <ul key={index} className="lesson-list">
            {block.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        )
      case 'note':
        return (
          <div key={index} className="callout">
            <div className="callout-title">{block.title || 'Note'}</div>
            <p className="callout-text">{block.text}</p>
          </div>
        )
      default:
        return null
    }
  })
}