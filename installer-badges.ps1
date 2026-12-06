# Télécharge uniquement les 16 PNG des badges depuis Bulbagarden.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$dest = Join-Path $root 'docs\img\badges'
if (-not (Test-Path (Join-Path $root 'docs\profile.js'))) {
    throw 'Placez ce script à la racine du dépôt Boundless Black 2 FR.'
}
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$assets = [ordered]@{
    'u0' = 'https://archives.bulbagarden.net/media/upload/8/85/Basic_Badge.png'
    'u1' = 'https://archives.bulbagarden.net/media/upload/3/3e/Toxic_Badge.png'
    'u2' = 'https://archives.bulbagarden.net/media/upload/8/8a/Insect_Badge.png'
    'u3' = 'https://archives.bulbagarden.net/media/upload/5/5b/Bolt_Badge.png'
    'u4' = 'https://archives.bulbagarden.net/media/upload/2/29/Quake_Badge.png'
    'u5' = 'https://archives.bulbagarden.net/media/upload/9/9c/Jet_Badge.png'
    'u6' = 'https://archives.bulbagarden.net/media/upload/c/c0/Legend_Badge.png'
    'u7' = 'https://archives.bulbagarden.net/media/upload/0/00/Wave_Badge.png'
    'j0' = 'https://archives.bulbagarden.net/media/upload/3/3a/HGSS_Zephyr_Badge.png'
    'j1' = 'https://archives.bulbagarden.net/media/upload/2/27/HGSS_Hive_Badge.png'
    'j2' = 'https://archives.bulbagarden.net/media/upload/4/4c/HGSS_Plain_Badge.png'
    'j3' = 'https://archives.bulbagarden.net/media/upload/8/8b/HGSS_Fog_Badge.png'
    'j4' = 'https://archives.bulbagarden.net/media/upload/d/d6/HGSS_Storm_Badge.png'
    'j5' = 'https://archives.bulbagarden.net/media/upload/6/6b/HGSS_Mineral_Badge.png'
    'j6' = 'https://archives.bulbagarden.net/media/upload/2/20/HGSS_Glacier_Badge.png'
    'j7' = 'https://archives.bulbagarden.net/media/upload/6/69/HGSS_Rising_Badge.png'
}

$errors = @()
foreach ($id in $assets.Keys) {
    $target = Join-Path $dest ($id + '.png')
    $temp = $target + '.download'
    try {
        Invoke-WebRequest -UseBasicParsing -Uri $assets[$id] -OutFile $temp -UserAgent 'BoundlessBlack2FR/1.0 (badge asset installation)' -TimeoutSec 30
        $data = [IO.File]::ReadAllBytes($temp)
        if ($data.Length -lt 33 -or [BitConverter]::ToString($data,0,8) -ne '89-50-4E-47-0D-0A-1A-0A') {
            throw 'Le fichier reçu n est pas une image PNG valide.'
        }
        Move-Item -LiteralPath $temp -Destination $target -Force
        Write-Host "[OK] $id.png" -ForegroundColor Green
    } catch {
        $errors += $id
        Write-Warning "$id : $($_.Exception.Message)"
    } finally {
        if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Force }
    }
}
if ($errors.Count -gt 0) { throw ("Téléchargements à retenter : " + ($errors -join ', ')) }
Write-Host '16 badges installés. Vous pouvez tester le site.' -ForegroundColor Green
