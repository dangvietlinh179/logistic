# One-command Production Deploy to Cloudflare Workers (https://supplier-dss.vnuis-dss.workers.dev)
# Run once: npx wrangler login
# Then run: powershell -ExecutionPolicy Bypass -File scripts\deploy-cloudflare.ps1

$ErrorActionPreference = "Stop"

Write-Host "1/4 Checking Wrangler authentication..." -ForegroundColor Cyan
npx wrangler whoami
if ($LASTEXITCODE -ne 0) {
  Write-Host "Opening Cloudflare browser login..." -ForegroundColor Yellow
  npx wrangler login
}

Write-Host "2/4 Generating and uploading production JWT secrets..." -ForegroundColor Cyan
$jwt = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
$ref = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
$jwt | npx wrangler secret put JWT_SECRET
$ref | npx wrangler secret put REFRESH_SECRET

Write-Host "3/4 Building Worker + Client Static Assets..." -ForegroundColor Cyan
npm run build

Write-Host "4/4 Deploying to Cloudflare Workers..." -ForegroundColor Cyan
npx wrangler deploy

Write-Host "`nDone! Live URL: https://supplier-dss.vnuis-dss.workers.dev" -ForegroundColor Green
