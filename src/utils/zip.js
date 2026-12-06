// Lightweight, dependency-free ZIP writer (STORE method, no compression).
// Used to export project folders offline. Produces a standard .zip archive
// (local headers + central directory + EOCD) that any unzipper can open.

let CRC_TABLE = null

function crcTable() {
  if (CRC_TABLE) return CRC_TABLE
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c >>> 0
  }
  CRC_TABLE = table
  return table
}

export function crc32(text) {
  const bytes = new TextEncoder().encode(String(text || ''))
  const table = crcTable()
  let crc = 0xffffffff
  for (let i = 0; i < bytes.length; i++) {
    crc = table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function utf8Length(text) {
  return new TextEncoder().encode(text).length
}

/**
 * Build a ZIP archive (store method) from a list of files.
 * @param {Array<{path:string, content:string}>} files
 * @returns {Uint8Array}
 */
export function makeZip(files) {
  const encoder = new TextEncoder()
  const parts = []
  let offset = 0

  const localHeaders = []
  const central = []

  for (const file of files) {
    const name = String(file.path || 'untitled').replace(/\\/g, '/')
    const content = String(file.content || '')
    const nameBytes = encoder.encode(name)
    const dataBytes = encoder.encode(content)
    const crc = crc32(content)

    const local = new Uint8Array(30 + nameBytes.length)
    const lv = new DataView(local.buffer)
    lv.setUint32(0, 0x04034b50, true)
    lv.setUint16(4, 20, true) // version needed
    lv.setUint16(6, 0x0800, true) // UTF-8 names
    lv.setUint16(8, 0, true) // store
    lv.setUint32(14, crc, true)
    lv.setUint32(18, dataBytes.length, true)
    lv.setUint32(22, dataBytes.length, true)
    lv.setUint16(26, nameBytes.length, true)
    local.set(nameBytes, 30)

    const localSize = local.length + dataBytes.length
    localHeaders.push({ local, dataBytes, localSize })
    central.push({
      nameBytes,
      crc,
      compSize: dataBytes.length,
      localOffset: offset,
    })
    offset += localSize
  }

  const cdStart = offset
  const centralSlices = []
  for (const entry of central) {
    const header = new Uint8Array(46 + entry.nameBytes.length)
    const dv = new DataView(header.buffer)
    dv.setUint32(0, 0x02014b50, true)
    dv.setUint16(4, 20, true) // version made by
    dv.setUint16(6, 20, true) // version needed
    dv.setUint16(8, 0x0800, true)
    dv.setUint16(10, 0, true) // store
    dv.setUint32(16, entry.crc, true)
    dv.setUint32(20, entry.compSize, true)
    dv.setUint32(24, entry.compSize, true)
    dv.setUint16(28, entry.nameBytes.length, true)
    dv.setUint32(42, entry.localOffset, true)
    header.set(entry.nameBytes, 46)
    centralSlices.push(header)
    offset += header.length
  }

  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(8, files.length, true)
  ev.setUint16(10, files.length, true)
  ev.setUint32(12, offset - cdStart, true)
  ev.setUint32(16, cdStart, true)

  const blob = new Uint8Array(offset + 22)
  let cursor = 0
  const put = (chunk) => {
    blob.set(chunk, cursor)
    cursor += chunk.length
  }
  for (const { local, dataBytes } of localHeaders) {
    put(local)
    put(dataBytes)
  }
  for (const header of centralSlices) put(header)
  put(eocd)
  return blob
}

/** Trigger a browser download of the archive. Offline-safe. */
export function downloadZip(filename, files) {
  const bytes = makeZip(files)
  const blob = new Blob([bytes], { type: 'application/zip' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.zip') ? filename : `${filename}.zip`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export default makeZip