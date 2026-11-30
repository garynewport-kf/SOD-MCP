param(
    [string]$WebServerRoot = 'C:\Source\Repos\WebServer',
    [string]$SiteUrl = 'http://localhost:8080/SOD-MCP/'
)

$ErrorActionPreference = 'Stop'
$site = Join-Path (Split-Path $PSScriptRoot -Parent) 'site'
$sites = Join-Path $WebServerRoot 'sites'
$destination = Join-Path $sites 'SOD-MCP'
$index = Join-Path $site 'index.html'
$overview = Join-Path $site 'projects\Knight Frank Research MCP Server\index.html'
$docx = Join-Path $site 'projects\Knight Frank Research MCP Server\Knight-Frank-Research-MCP-SOD.docx'
$researchDocx = Join-Path $site 'projects\Knight Frank Research MCP Server\research\Knight Frank Research MCP Server - Documentation.docx'

if (-not (Test-Path -LiteralPath $index -PathType Leaf)) {
    throw "Built site not found at $site. Build the site before deploying."
}
if (-not (Test-Path -LiteralPath $docx -PathType Leaf)) {
    throw "The generated SOD Word document is missing from $site. Generate it before deploying."
}
if (-not (Test-Path -LiteralPath $researchDocx -PathType Leaf)) {
    throw "The research documentation Word document is missing from $site."
}
if (-not (Test-Path -LiteralPath $sites -PathType Container)) {
    throw "Webserver sites directory not found at $sites."
}

$buildDir = Join-Path ([System.IO.Path]::GetTempPath()) ("sod-mcp-build-" + [guid]::NewGuid().ToString())
try {
    & python -m mkdocs build --strict --config-file (Join-Path (Split-Path $PSScriptRoot -Parent) 'mkdocs.yml') --site-dir $buildDir
    if ($LASTEXITCODE -ne 0) {
        throw "Site build failed with exit code $LASTEXITCODE."
    }

    & robocopy $buildDir $site /E /XJ /R:2 /W:1 /NFL /NDL /NJH /NJS
    if ($LASTEXITCODE -ge 8) {
        throw "Built site copy failed with robocopy exit code $LASTEXITCODE."
    }
}
finally {
    if (Test-Path -LiteralPath $buildDir -PathType Container) {
        Remove-Item -LiteralPath $buildDir -Recurse -Force
    }
}

& robocopy $site $destination /E /XJ /R:2 /W:1 /NFL /NDL /NJH /NJS
if ($LASTEXITCODE -ge 8) {
    throw "Site copy failed with robocopy exit code $LASTEXITCODE."
}

try {
    $response = Invoke-WebRequest -Uri $SiteUrl -UseBasicParsing -TimeoutSec 10
}
catch {
    throw "Site copied to $destination, but $SiteUrl could not be reached: $($_.Exception.Message)"
}
if ($response.StatusCode -ne 200) {
    throw "Site copied to $destination, but $SiteUrl returned HTTP $($response.StatusCode)."
}

function Get-Sha256 {
    param([System.IO.Stream]$Stream)

    $hash = [System.Security.Cryptography.SHA256]::Create()
    try {
        $Stream.Position = 0
        return [BitConverter]::ToString($hash.ComputeHash($Stream))
    }
    finally {
        $hash.Dispose()
    }
}

$actual = Get-Sha256 $response.RawContentStream
$stream = [System.IO.File]::OpenRead($index)
try {
    $expected = Get-Sha256 $stream
}
finally {
    $stream.Dispose()
}
if ($actual -ne $expected) {
    throw "Site copied to $destination, but $SiteUrl did not return the deployed index."
}

function Test-ServedFile {
    param(
        [string]$Path,
        [string]$Url,
        [string]$Description
    )

    try {
        $served = Invoke-WebRequest -Uri $Url -UseBasicParsing -Headers @{ 'Cache-Control' = 'no-cache' } -TimeoutSec 10
    }
    catch {
        throw "Site copied to $destination, but the $Description at $Url could not be reached: $($_.Exception.Message)"
    }
    if ($served.StatusCode -ne 200) {
        throw "Site copied to $destination, but the $Description at $Url returned HTTP $($served.StatusCode)."
    }

    $actual = Get-Sha256 $served.RawContentStream
    $stream = [System.IO.File]::OpenRead($Path)
    try {
        $expected = Get-Sha256 $stream
    }
    finally {
        $stream.Dispose()
    }
    if ($actual -ne $expected) {
        throw "Site copied to $destination, but $Url did not return the deployed $Description."
    }
}

$siteBaseUrl = $SiteUrl.TrimEnd('/')
Test-ServedFile $overview "$siteBaseUrl/projects/Knight%20Frank%20Research%20MCP%20Server/" 'solution overview page'
Test-ServedFile $docx "$siteBaseUrl/projects/Knight%20Frank%20Research%20MCP%20Server/Knight-Frank-Research-MCP-SOD.docx" 'downloadable SOD'
Test-ServedFile $researchDocx "$siteBaseUrl/projects/Knight%20Frank%20Research%20MCP%20Server/research/Knight%20Frank%20Research%20MCP%20Server%20-%20Documentation.docx" 'research documentation'

Write-Host "Deployed and verified site and Word documents: $SiteUrl"
