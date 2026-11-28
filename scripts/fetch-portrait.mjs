import { execFileSync } from 'node:child_process'
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'

const url = 'https://s.gravatar.com/avatar/f00946fbd1a30d45a1122c2d1b7cb966?s=2048'
const target = fileURLToPath(new URL('../dist/assets/portrait.jpg', import.meta.url))
const temporary = target + '.tmp'

try {
  const image = execFileSync('curl', [
    '--fail', '--silent', '--show-error', '--location',
    '--proto', '=https', '--proto-redir', '=https', '--max-redirs', '4',
    '--connect-timeout', '8', '--max-time', '20', '--retry', '1',
    '--max-filesize', '8388608', url
  ], { maxBuffer: 8388608, timeout: 45000 })
  if (image.length < 128 || image[0] !== 0xff || image[1] !== 0xd8 ||
      image[2] !== 0xff || image[image.length - 2] !== 0xff || image[image.length - 1] !== 0xd9) {
    throw new Error('Gravatar did not return a complete JPEG')
  }
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(temporary, image)
  renameSync(temporary, target)
  console.log('Prepared first-party portrait for dist')
} catch (error) {
  rmSync(temporary, { force: true })
  console.error('Portrait build failed:', error.message)
  process.exitCode = 1
}
