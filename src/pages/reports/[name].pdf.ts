import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { services, type Service } from '../../lib/services'

export async function getStaticPaths() {
  return (await services())
    .filter((item) => item.data.report)
    .map((entry) => ({ params: { name: 'report-' + entry.data.report + '-demo' }, props: { entry } }))
}
export async function GET({ props }: { props: { entry: Service } }) {
  const data = props.entry.data
  const document = await PDFDocument.create({ updateMetadata: false })
  document.setTitle('PulsarPoint | ' + data.title + ' sample report')
  document.setAuthor('PulsarPoint LLC')
  const bold = await document.embedFont(StandardFonts.HelveticaBold)
  const body = await document.embedFont(StandardFonts.Helvetica)
  const mono = await document.embedFont(StandardFonts.Courier)
  const page = document.addPage([595, 842])
  const ink = rgb(0.035, 0.08, 0.18),
    blue = rgb(0.08, 0.26, 0.89),
    gray = rgb(0.24, 0.32, 0.44)
  const line = (title: string, y: number, size: number, font = body, color = ink) =>
    page.drawText(title, { x: 48, y, font, size, color, maxWidth: 498, lineHeight: size * 1.48 })
  page.drawRectangle({ x: 0, y: 832, width: 595, height: 10, color: blue })
  line('PulsarPoint', 765, 22, bold)
  line('SAMPLE REPORT     /     ILLUSTRATIVE EXCERPT', 708, 12, mono, blue)
  line(data.title, 660, 30, bold)
  line(
    'This fictional example shows how we report a finding. It contains no customer data or assessment results.',
    621,
    13,
    body,
    gray,
  )
  page.drawLine({ start: { x: 48, y: 555 }, end: { x: 545, y: 555 }, thickness: 1, color: blue })
  line('01    /    FINDING', 510, 12, mono, blue)
  line(data.finding, 473, 23, bold)
  line('Business impact', 419, 16, bold)
  line(data.impact, 392, 13, body, gray)
  line('Recommended fix', 309, 16, bold)
  line(data.fix, 282, 13, body, gray)
  line('Verification', 200, 16, bold)
  line(
    'Repeat the relevant checks with the agreed test accounts. Record the result and any remaining limitations before closing the finding.',
    173,
    13,
    body,
    gray,
  )
  line('www.pulsarpoint.com     /     info@pulsarpoint.com', 53, 11, mono, blue)
  return new Response(new Uint8Array(await document.save()), {
    headers: { 'Content-Type': 'application/pdf' },
  })
}
