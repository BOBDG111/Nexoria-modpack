const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

// เปลี่ยน USERNAME และ REPO ให้เป็นของคุณ
const GITHUB_USER = 'BOBDG111'
const REPO_NAME = 'Nexoria-modpack'
const BRANCH = 'main'

const BASE_URL = `https://raw.githubusercontent.com/${GITHUB_USER}/${REPO_NAME}/${BRANCH}`
const MANAGED_DIRS = ['mods', 'config', 'scripts', 'kubejs',  'resourcepacks'] // โฟลเดอร์ที่ต้องการให้ระบบเช็คและอัปเดต

const EXTERNAL_FILES = [
  {
    path: 'mods/L_Enders_Cataclysm-3.16.jar',
    url: 'https://github.com/BOBDG111/Nexoria-modpack/releases/download/large-mods/L_Enders_Cataclysm-3.16.jar',
    sha256: 'ac1028f4bfaa2629d80ce3c1f26e28ceec2e6f2aaaac3bb03dd8957856d2e7ca'
  }
]

function scanDir(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return []
  let results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results = results.concat(scanDir(fullPath, baseDir))
    } else {
      const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/')
      const buffer = fs.readFileSync(fullPath)
      const sha256 = crypto.createHash('sha256').update(buffer).digest('hex')
      results.push({
        path: relPath,
        url: `${BASE_URL}/${relPath.split('/').map(encodeURIComponent).join('/')}`,
        sha256
      })
    }
  }
  return results
}

const files = [...EXTERNAL_FILES]
for (const folder of MANAGED_DIRS) {
  files.push(...scanDir(path.join(__dirname, folder), __dirname))
}

const manifest = {
  modpackVersion: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
  forgeInstaller: {
    fileName: 'forge-1.20.1-47.4.23-installer.jar',
    url: 'https://maven.minecraftforge.net/net/minecraftforge/forge/1.20.1-47.4.23/forge-1.20.1-47.4.23-installer.jar'
  },
  managedDirs: MANAGED_DIRS,
  files
}

fs.writeFileSync(path.join(__dirname, 'manifest.json'), JSON.stringify(manifest, null, 2))
console.log(`สร้าง manifest.json สำเร็จ! พบไฟล์ทั้งหมด ${files.length} ไฟล์`)