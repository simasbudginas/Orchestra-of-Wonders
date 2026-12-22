import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Staff from '../src/academy/Staff'
import { poolFor } from '../src/academy/lessons'

describe('Catch a note', () => {
  it.each([-1, 0, 1])('preserves the staff and flight path at offset %i on reveal', (offset) => {
    for (const pitch of poolFor(3, 5)) {
      const render = (labels: boolean, caught: boolean) =>
        renderToStaticMarkup(
          <Staff notes={[pitch]} offset={offset} labels={labels} colors={labels} caught={caught} />,
        )
      const question = render(false, false)
      const geometry = (svg: string) => svg.match(/viewBox="[^"]+"|transform="[^"]+"|<line [^>]+>/g)
      expect(question).toContain('viewBox=')
      expect(question.match(/<line x1="3" /g)).toHaveLength(5)
      expect(question).not.toContain('<text')
      for (const reveal of [render(true, false), render(true, true)]) {
        expect(geometry(reveal)).toEqual(geometry(question))
        expect(reveal).toContain('<text')
      }
    }
  })
})
