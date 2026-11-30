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
$researchDocxSource = Join-Path (Split-Path $PSScriptRoot -Parent) 'Vault\projects\Knight Frank Research MCP Server\research\Knight Frank Research MCP Server - Documentation.docx'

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

function Generate-SodWordDocument {
    $root = Split-Path $PSScriptRoot -Parent
    $projectDir = Join-Path $root 'Vault\projects\Knight Frank Research MCP Server'
    $source = Join-Path $projectDir 'README.md'
    $template = Join-Path $root 'Vault\templates\SOD - Solution Overview Document - Template.docx'
    $quartoCommand = Get-Command quarto -ErrorAction SilentlyContinue

    if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
        throw "The SOD source document is missing: $source"
    }
    if (-not (Test-Path -LiteralPath $template -PathType Leaf)) {
        throw "The SOD Word template is missing: $template"
    }
    if (-not $quartoCommand) {
        throw "Quarto is required to generate the SOD Word document, but 'quarto' was not found in PATH."
    }

    $sourceText = Get-Content -LiteralPath $source -Raw
    $firstTitleMatch = [regex]::Match($sourceText, '(?m)^# (?<title>[^\r\n]+)\r?$')
    if (-not $firstTitleMatch.Success) {
        throw "The SOD source must start with a Markdown title."
    }

    $projectUrl = "$($SiteUrl.TrimEnd('/'))/projects/Knight%20Frank%20Research%20MCP%20Server"
    $content = [regex]::Replace($sourceText, '^# [^\r\n]+\r?\n', '', 1)
    $content = [regex]::Replace($content, '(?m)^```mermaid\s*$', '```{mermaid}')
    $content = $content.Replace('(architecture/azure-mcp-as-is.md)', "($projectUrl/architecture/azure-mcp-as-is/)")
    $content = $content.Replace('(architecture/azure-mcp-sql-architecture.md)', "($projectUrl/architecture/azure-mcp-sql-architecture/)")
    $content = $content.Replace('(architecture/mcp-access-addendum.md)', "($projectUrl/architecture/mcp-access-addendum/)")
    $content = $content.Replace('(research/mcp-servers-fastapi-fastmcp.md)', "($projectUrl/research/mcp-servers-fastapi-fastmcp/)")
    $content = $content.Replace('(research/oxford-economics.md)', "($projectUrl/research/oxford-economics/)")
    $content = $content.Replace('(research/macrobond.md)', "($projectUrl/research/macrobond/)")
    $content = $content.Replace('(poc/README.md)', "($projectUrl/poc/)")
    $content = $content.Replace('(research/Knight%20Frank%20Research%20MCP%20Server%20-%20Documentation.docx)', "($projectUrl/research/Knight%20Frank%20Research%20MCP%20Server%20-%20Documentation.docx)")

    $qmdDir = Join-Path ([System.IO.Path]::GetTempPath()) ("sod-mcp-qmd-" + [guid]::NewGuid().ToString())
    New-Item -ItemType Directory -Path $qmdDir | Out-Null
    $qmdName = 'sod.qmd'
    $outputName = 'sod.docx'
    $qmd = Join-Path $qmdDir $qmdName
    $output = Join-Path $qmdDir $outputName
    Set-Content -LiteralPath $qmd -Value $content -Encoding UTF8

    try {
        Push-Location $qmdDir
        try {
            & $quartoCommand.Source render $qmdName --to docx --output $outputName `
                --reference-doc $template `
                --metadata "title=Solution Overview Document (SOD)" `
                --metadata "subtitle=$($firstTitleMatch.Groups['title'].Value)" `
                --resource-path $projectDir `
                --shift-heading-level-by=-1
            if ($LASTEXITCODE -ne 0) {
                throw "SOD Word document rendering failed with exit code $LASTEXITCODE."
            }
        }
        finally {
            Pop-Location
        }

        if (-not (Test-Path -LiteralPath $output -PathType Leaf)) {
            throw "Quarto completed without creating the SOD Word document."
        }
        $docxDir = Split-Path $docx -Parent
        if (-not (Test-Path -LiteralPath $docxDir -PathType Container)) {
            New-Item -ItemType Directory -Path $docxDir | Out-Null
        }
        Copy-Item -LiteralPath $output -Destination $docx -Force
        Write-Host "Generated SOD Word document: $docx"
    }
    finally {
        if (Test-Path -LiteralPath $qmdDir -PathType Container) {
            Remove-Item -LiteralPath $qmdDir -Recurse -Force
        }
    }
}

Generate-SodWordDocument

if (Test-Path -LiteralPath $researchDocxSource -PathType Leaf) {
    $researchDocxDir = Split-Path $researchDocx -Parent
    if (-not (Test-Path -LiteralPath $researchDocxDir -PathType Container)) {
        New-Item -ItemType Directory -Path $researchDocxDir | Out-Null
    }
    Copy-Item -LiteralPath $researchDocxSource -Destination $researchDocx -Force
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
if (Test-Path -LiteralPath $researchDocx -PathType Leaf) {
    Test-ServedFile $researchDocx "$siteBaseUrl/projects/Knight%20Frank%20Research%20MCP%20Server/research/Knight%20Frank%20Research%20MCP%20Server%20-%20Documentation.docx" 'research documentation'
}

Write-Host "Deployed and verified site and Word documents: $SiteUrl"
