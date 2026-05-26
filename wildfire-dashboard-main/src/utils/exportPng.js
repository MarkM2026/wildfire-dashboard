import html2canvas from 'html2canvas'

/**
 * Export a DOM element as a PNG download
 * @param {React.RefObject} ref - ref to the element to export
 * @param {string} filename - name of the downloaded file (without extension)
 */
export async function exportAsPng(ref, filename = 'wildfire-chart') {
  if (!ref?.current) return
  try {
    const canvas = await html2canvas(ref.current, {
      backgroundColor: null,
      scale: 2,
      useCORS: true,
      logging: false,
    })
    const link = document.createElement('a')
    link.download = `${filename}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } catch (err) {
    console.error('Export failed:', err)
  }
}
