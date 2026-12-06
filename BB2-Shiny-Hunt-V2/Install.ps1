$ErrorActionPreference = 'Stop'
$root = (Get-Location).Path
$docs = Join-Path $root 'docs'
$profilePath = Join-Path $docs 'profile.js'
$indexPath = Join-Path $docs 'index.html'
$jsSource = Join-Path $PSScriptRoot 'files\shiny-hunt.js'
$cssSource = Join-Path $PSScriptRoot 'files\shiny-hunt.css'
foreach ($file in @($profilePath,$indexPath,$jsSource,$cssSource)) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) {
        throw "Fichier introuvable : $file. Lancez le script depuis la racine du depot."
    }
}
$utf8 = [System.Text.UTF8Encoding]::new($false)
$patches = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('W3siYmVmb3JlIjogImNvbnN0IGVtcHR5PSgpPT4oe3ZlcnNpb246MixpbXBvcnRlZDpudWxsLG1hbnVhbDp7fSxsZWdhY3lTcGVjaWVzOnt9LGJhZGdlUHJvZmlsZXM6e319KTsiLCAiYWZ0ZXIiOiAiY29uc3QgZW1wdHk9KCk9Pih7dmVyc2lvbjoyLGltcG9ydGVkOm51bGwsbWFudWFsOnt9LGxlZ2FjeVNwZWNpZXM6e30sYmFkZ2VQcm9maWxlczp7fSxodW50Q2xhaW1zOnt9fSk7XG4gLy8gSHVudCBkZWNsYXJhdGlvbnMgbmV2ZXIgZW50ZXIgdGhlIHNhdmUgcmVhZGVyJ3MgY29uZmlybWVkIHNoaW55IGFycmF5cy5cbiBjb25zdCBodW50SWRlbnRpdHk9eD0+eD8udHJhaW5lciYmeC50cmFpbmVySWQhPW51bGw/SlNPTi5zdHJpbmdpZnkoW3gudHJhaW5lcix4LnRyYWluZXJJZF0pOm51bGw7XG4gZnVuY3Rpb24gdmFsaWRIdW50Q2xhaW1zKHhzKXtcbiAgY29uc3Qgb3V0PXt9O1xuICBmb3IoY29uc3QgW2lkLGNdIG9mIE9iamVjdC5lbnRyaWVzKHhzfHx7fSkpe1xuICAgaWYoIS9eW2EtekEtWjAtOV8tXXsxLDEwMH0kLy50ZXN0KGlkKXx8IWN8fCFieUtleS5oYXMoYy5rZXkpfHwhWydwZW5kaW5nJywnY29uZmlybWVkJywncmVqZWN0ZWQnXS5pbmNsdWRlcyhjLnN0YXR1cyl8fCFOdW1iZXIuaXNGaW5pdGUoYy5hdCkpY29udGludWU7XG4gICBvdXRbaWRdPXtrZXk6Yy5rZXksdHJhaW5lcjp0eXBlb2YgYy50cmFpbmVyPT09J3N0cmluZyc/Yy50cmFpbmVyOm51bGwsYXQ6Yy5hdCxiYXNlbGluZTpOdW1iZXIuaXNGaW5pdGUoYy5iYXNlbGluZSk/Yy5iYXNlbGluZTowLHN0YXR1czpjLnN0YXR1c307XG4gIH1cbiAgcmV0dXJuIG91dDtcbiB9XG4gZnVuY3Rpb24gZGVjbGFyZUh1bnRTaGlueShrZXksaWQpe1xuICBpZighYnlLZXkuaGFzKGtleSl8fHR5cGVvZiBpZCE9PSdzdHJpbmcnfHwhL15bYS16QS1aMC05Xy1dezEsMTAwfSQvLnRlc3QoaWQpKXJldHVybiBudWxsO1xuICBpZihPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoc3RhdGUuaHVudENsYWltcyxpZCkpcmV0dXJuIHN0YXRlLmh1bnRDbGFpbXNbaWRdLnN0YXR1cztcbiAgc3RhdGUuaHVudENsYWltc1tpZF09e2tleSx0cmFpbmVyOmh1bnRJZGVudGl0eShzdGF0ZS5pbXBvcnRlZCksYXQ6RGF0ZS5ub3coKSxiYXNlbGluZTpzdGF0ZS5pbXBvcnRlZD8uZmlsZU1vZGlmaWVkQXR8fDAsc3RhdHVzOidwZW5kaW5nJ307XG4gIHBlcnNpc3QoKTtyZWZyZXNoKHRydWUpO3JldHVybiAncGVuZGluZyc7XG4gfVxuIGZ1bmN0aW9uIHJlY29uY2lsZUh1bnRTaGluaWVzKGYsZGVjb2RlZCl7XG4gIGNvbnN0IGlkZW50aXR5PWh1bnRJZGVudGl0eShkZWNvZGVkKTtcbiAgaWYoIWlkZW50aXR5fHxkZWNvZGVkLmJveGVzUmVhZCE9PTQwfHwhZGVjb2RlZC5wYXJ0eVJlYWR8fCFBcnJheS5pc0FycmF5KGRlY29kZWQuc2hpbnlGb3Jtcyl8fCFBcnJheS5pc0FycmF5KGRlY29kZWQuc2hpbnlTcGVjaWVzKSlyZXR1cm47XG4gIGNvbnN0IGV4YWN0PW5ldyBTZXQodmFsaWRLZXlzKGRlY29kZWQuc2hpbnlGb3JtcykpLG1vZGlmaWVkPU51bWJlcihmLmxhc3RNb2RpZmllZCk7XG4gIGlmKCFOdW1iZXIuaXNGaW5pdGUobW9kaWZpZWQpKXJldHVybjtcbiAgZm9yKGNvbnN0IGMgb2YgT2JqZWN0LnZhbHVlcyhzdGF0ZS5odW50Q2xhaW1zKSl7XG4gICBpZihjLnN0YXR1cyE9PSdwZW5kaW5nJ3x8KGMudHJhaW5lciYmYy50cmFpbmVyIT09aWRlbnRpdHkpfHxtb2RpZmllZDw9Yy5iYXNlbGluZSljb250aW51ZTtcbiAgIC8vIElnbm9yZSBvbGQgaW1wb3J0cyBhbmQgcmVwZWF0ZWQgcmVhZHMgb2YgdGhlIHByZS1kZWNsYXJhdGlvbiBzYXZlLlxuICAgLy8gQWxsb3cgdHdvIHNlY29uZHMgZm9yIGZpbGVzeXN0ZW0gdGltZXN0YW1wIHByZWNpc2lvbi5cbiAgIGlmKG1vZGlmaWVkPGMuYXQtMjAwMCYmIWV4YWN0LmhhcyhjLmtleSkpY29udGludWU7XG4gICBjLnRyYWluZXI9aWRlbnRpdHk7Yy5zdGF0dXM9ZXhhY3QuaGFzKGMua2V5KT8nY29uZmlybWVkJzoncmVqZWN0ZWQnO1xuICB9XG4gfSJ9LCB7ImJlZm9yZSI6ICJyZXR1cm4ge3ZlcnNpb246MixtYW51YWwsaW1wb3J0ZWQsbGVnYWN5U3BlY2llcyxiYWRnZVByb2ZpbGVzfTsiLCAiYWZ0ZXIiOiAicmV0dXJuIHt2ZXJzaW9uOjIsbWFudWFsLGltcG9ydGVkLGxlZ2FjeVNwZWNpZXMsYmFkZ2VQcm9maWxlcyxodW50Q2xhaW1zOnZhbGlkSHVudENsYWltcyh4Lmh1bnRDbGFpbXMpfTsifSwgeyJiZWZvcmUiOiAibGV0IHNoaW55SWRzPW5ldyBTZXQoKSxzaGlueVJvd3M9bmV3IFNldCgpLGV4YWN0U2hpbnk9bmV3IFNldCgpOyIsICJhZnRlciI6ICJsZXQgc2hpbnlJZHM9bmV3IFNldCgpLHNoaW55Um93cz1uZXcgU2V0KCksZXhhY3RTaGlueT1uZXcgU2V0KCkscGVuZGluZ1NoaW55PW5ldyBTZXQoKTsifSwgeyJiZWZvcmUiOiAiZm9yKGNvbnN0IHtrfSBvZiByZXByZXNlbnRhdGl2ZS52YWx1ZXMoKSlzaGlueVJvd3MuYWRkKGspOyIsICJhZnRlciI6ICJmb3IoY29uc3Qge2t9IG9mIHJlcHJlc2VudGF0aXZlLnZhbHVlcygpKXNoaW55Um93cy5hZGQoayk7XG4gIGNvbnN0IGlkZW50aXR5PWh1bnRJZGVudGl0eShzdGF0ZS5pbXBvcnRlZCk7XG4gIHBlbmRpbmdTaGlueT1uZXcgU2V0KE9iamVjdC52YWx1ZXMoc3RhdGUuaHVudENsYWltcykuZmlsdGVyKGM9PmMuc3RhdHVzPT09J3BlbmRpbmcnJiYoIWMudHJhaW5lcnx8Yy50cmFpbmVyPT09aWRlbnRpdHkpKS5tYXAoYz0+Yy5rZXkpKTtcbiAgZm9yKGNvbnN0IGsgb2YgcGVuZGluZ1NoaW55KXtzaGlueVJvd3MuYWRkKGspO3NoaW55SWRzLmFkZChzaWQoaykpO30ifSwgeyJiZWZvcmUiOiAiem9uZVN0YXR1czpzdGF0dXMsaXNXaWxkQ2F1Z2h0Oms9Pm93bmVkKGspLGdldFJ1blN1bW1hcnl9OyIsICJhZnRlciI6ICJ6b25lU3RhdHVzOnN0YXR1cyxpc1dpbGRDYXVnaHQ6az0+b3duZWQoayksZ2V0UnVuU3VtbWFyeSxkZWNsYXJlSHVudFNoaW55LGdldEh1bnRTaGlueVN0YXR1czppZD0+T2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKHN0YXRlLmh1bnRDbGFpbXMsaWQpP3N0YXRlLmh1bnRDbGFpbXNbaWRdLnN0YXR1czpudWxsfTsifSwgeyJiZWZvcmUiOiAiY29uc3Qgc2hpbnlDb3VudD12YWxpZFNwZWNpZXMoaW1wb3J0ZWQ/LnNoaW55Q29uZmlybWVkPz9pbXBvcnRlZD8uc2hpbnlTcGVjaWVzKS5sZW5ndGg7IiwgImFmdGVyIjogImNvbnN0IHNoaW55Q291bnQ9c2hpbnlJZHMuc2l6ZTsifSwgeyJiZWZvcmUiOiAic3RhdHMuc2hpbnkubi50ZXh0Q29udGVudD1zaGlueVJlYWR5P2ZtdChzaGlueUNvdW50KSsnIC8gJytmbXQoYmFzZXMubGVuZ3RoKTon4oCUIC8gJytmbXQoYmFzZXMubGVuZ3RoKTsiLCAiYWZ0ZXIiOiAic3RhdHMuc2hpbnkubi50ZXh0Q29udGVudD0oc2hpbnlSZWFkeXx8cGVuZGluZ1NoaW55LnNpemUpP2ZtdChzaGlueUNvdW50KSsnIC8gJytmbXQoYmFzZXMubGVuZ3RoKTon4oCUIC8gJytmbXQoYmFzZXMubGVuZ3RoKTsifSwgeyJiZWZvcmUiOiAic3RhdHMuc2hpbnkubi5wYXJlbnRFbGVtZW50LnRpdGxlPUJCMl9UKFwiRXNww6hjZXMgc2hpbnkgZGlzdGluY3RlcyBjb25maXJtw6llcyBkYW5zIGzigJnDqXF1aXBlIGV0IGxlcyBib8OudGVzLiBMZXMgY2FwdHVyZXMgZMOpasOgIGNvbmZpcm3DqWVzIHNvbnQgY29uc2VydsOpZXMgbG9ycyBkZXMgcsOpaW1wb3J0YXRpb25zIGR1IG3Dqm1lIGRyZXNzZXVyLlwiKTsiLCAiYWZ0ZXIiOiAiaWYocGVuZGluZ1NoaW55LnNpemUpc3RhdHMuc2hpbnkuc3ViLnRleHRDb250ZW50PVtzdGF0cy5zaGlueS5zdWIudGV4dENvbnRlbnQsZm10KHBlbmRpbmdTaGlueS5zaXplKSsoQkIyX0xBTkc9PT0nZW4nPycgcGVuZGluZyBzYXZlIHZlcmlmaWNhdGlvbic6JyBlbiBhdHRlbnRlIGRlIHbDqXJpZmljYXRpb24nKV0uZmlsdGVyKEJvb2xlYW4pLmpvaW4oJyDCtyAnKTtcbiAgc3RhdHMuc2hpbnkubi5wYXJlbnRFbGVtZW50LnRpdGxlPUJCMl9MQU5HPT09J2VuJz8nRGlzdGluY3Qgc2hpbnkgc3BlY2llcywgaW5jbHVkaW5nIHByb3Zpc2lvbmFsIGh1bnQgZGVjbGFyYXRpb25zLiBPbmx5IGEgc2F2ZSBjYW4gY29uZmlybSBhIGRlY2xhcmF0aW9uLic6J0VzcMOoY2VzIHNoaW55IGRpc3RpbmN0ZXMsIGTDqWNsYXJhdGlvbnMgZGUgY2hhc3NlIHByb3Zpc29pcmVzIGNvbXByaXNlcy4gU2V1bGUgdW5lIHNhdXZlZ2FyZGUgcGV1dCBjb25maXJtZXIgdW5lIGTDqWNsYXJhdGlvbi4nOyJ9LCB7ImJlZm9yZSI6ICJtYXJrLnRpdGxlPWV4YWN0U2hpbnkuaGFzKGspP0JCMl9UKFwiRm9ybWUgb2J0ZW51ZSBlbiBzaGlueVwiKTpCQjJfVChcIkVzcMOoY2Ugb2J0ZW51ZSBlbiBzaGlueSDCtyBmb3JtZSBleGFjdGUgbm9uIGNvbmZpcm3DqWUgKGFjdHVhbGlzZXogbGEgc2F1dmVnYXJkZSlcIik7IiwgImFmdGVyIjogIm1hcmsudGl0bGU9ZXhhY3RTaGlueS5oYXMoayk/QkIyX1QoXCJGb3JtZSBvYnRlbnVlIGVuIHNoaW55XCIpOnBlbmRpbmdTaGlueS5oYXMoayk/KEJCMl9MQU5HPT09J2VuJz8nU2hpbnkgZGVjbGFyZWQgwrcgcGVuZGluZyBzYXZlIHZlcmlmaWNhdGlvbic6J1NoaW55IGTDqWNsYXLDqSDCtyBlbiBhdHRlbnRlIGRlIHbDqXJpZmljYXRpb24nKTpCQjJfVChcIkVzcMOoY2Ugb2J0ZW51ZSBlbiBzaGlueSDCtyBmb3JtZSBleGFjdGUgbm9uIGNvbmZpcm3DqWUgKGFjdHVhbGlzZXogbGEgc2F1dmVnYXJkZSlcIik7In0sIHsiYmVmb3JlIjogImNvbnN0IHVzZVNoaW55PWV4YWN0U2hpbnkuaGFzKGspJiZzaGlueUFzc2V0S2V5cy5oYXMoayk7IiwgImFmdGVyIjogImNvbnN0IHVzZVNoaW55PShleGFjdFNoaW55LmhhcyhrKXx8cGVuZGluZ1NoaW55LmhhcyhrKSkmJnNoaW55QXNzZXRLZXlzLmhhcyhrKTsifSwgeyJiZWZvcmUiOiAic3RhdGUuaW1wb3J0ZWQ9ey4uLmRlY29kZWQsc2hhZG93VHJhY2tlcixwcmVzZW50LGNvbmZpcm1lZDp2YWxpZEtleXMoWy4uLnByZXZpb3VzLC4uLnByZXNlbnRdKSxzaGlueUNvbmZpcm1lZCxzaGlueUZvcm1zQ29uZmlybWVkLGZpbGU6Zi5uYW1lLGZpbGVNb2RpZmllZEF0OmYubGFzdE1vZGlmaWVkfTtwZXJzaXN0KCk7cmVmcmVzaCh0cnVlKTsiLCAiYWZ0ZXIiOiAic3RhdGUuaW1wb3J0ZWQ9ey4uLmRlY29kZWQsc2hhZG93VHJhY2tlcixwcmVzZW50LGNvbmZpcm1lZDp2YWxpZEtleXMoWy4uLnByZXZpb3VzLC4uLnByZXNlbnRdKSxzaGlueUNvbmZpcm1lZCxzaGlueUZvcm1zQ29uZmlybWVkLGZpbGU6Zi5uYW1lLGZpbGVNb2RpZmllZEF0OmYubGFzdE1vZGlmaWVkfTtyZWNvbmNpbGVIdW50U2hpbmllcyhmLGRlY29kZWQpO3BlcnNpc3QoKTtyZWZyZXNoKHRydWUpOyJ9XQ==')) | ConvertFrom-Json
$original = [IO.File]::ReadAllText($profilePath)
$profile = $original.Replace("`r`n","`n")
foreach ($patch in $patches) {
    $old = [string]$patch.before
    $new = [string]$patch.after
    if ($profile.Contains($new)) { continue }
    $first = $profile.IndexOf($old,[StringComparison]::Ordinal)
    if ($first -lt 0 -or $profile.IndexOf($old,$first + $old.Length,[StringComparison]::Ordinal) -ge 0) {
        throw "Le Profil ne correspond pas a la version attendue. Aucune modification appliquee. Ancre : $old"
    }
    $profile = $profile.Substring(0,$first) + $new + $profile.Substring($first+$old.Length)
}
if ($original.Contains("`r`n")) { $profile = $profile.Replace("`n","`r`n") }
$html = [IO.File]::ReadAllText($indexPath)
$profileRegex = '(?i)(<script\b[^>]*\bsrc\s*=\s*["''](?:\./)?profile\.js)(?:\?[^"'']*)?(["''])'
if ([regex]::Matches($html,$profileRegex).Count -ne 1) { throw "Impossible d'identifier le chargement unique de profile.js. Aucune modification appliquee." }
$html = [regex]::Replace($html,$profileRegex,'${1}?v=20261206-shiny-hunt-v2${2}')
$huntRegex = '(?i)<script\b[^>]*\bsrc\s*=\s*["''](?:\./)?shiny-hunt\.js(?:\?[^"'']*)?["''][^>]*>\s*</script>'
$huntCount = [regex]::Matches($html,$huntRegex).Count
if ($huntCount -gt 1) { throw "Plusieurs modules Shiny Hunt sont charges. Aucune modification appliquee." }
$tag = '<script src="shiny-hunt.js?v=2"></script>'
if ($huntCount -eq 1) {
    $html = [regex]::Replace($html,$huntRegex,$tag)
} else {
    $end = $html.LastIndexOf('</body>',[StringComparison]::OrdinalIgnoreCase)
    if ($end -lt 0) { throw "Balise body introuvable. Aucune modification appliquee." }
    $html = $html.Insert($end,$tag+"`r`n")
}
# Backup outside the repository. No save files or browser data are touched.
$backup = Join-Path ([IO.Path]::GetTempPath()) ('BB2-Shiny-Hunt-V2-backup-'+[guid]::NewGuid().ToString('N'))
[IO.Directory]::CreateDirectory($backup) | Out-Null
$targets = @($profilePath,$indexPath,(Join-Path $docs 'shiny-hunt.js'),(Join-Path $docs 'shiny-hunt.css'))
foreach ($file in $targets) {
    if (Test-Path -LiteralPath $file) { Copy-Item -LiteralPath $file -Destination $backup }
}
try {
    [IO.File]::WriteAllText($profilePath,$profile,$utf8)
    [IO.File]::WriteAllText($indexPath,$html,$utf8)
    Copy-Item -LiteralPath $jsSource -Destination $targets[2] -Force
    Copy-Item -LiteralPath $cssSource -Destination $targets[3] -Force
} catch {
    foreach ($file in $targets) {
        $oldFile = Join-Path $backup ([IO.Path]::GetFileName($file))
        if (Test-Path -LiteralPath $oldFile) { Copy-Item -LiteralPath $oldFile -Destination $file -Force }
        elseif (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file -Force }
    }
    throw
}
Write-Host 'Shiny Hunt V2 installee. Actualisez la documentation (Ctrl + F5).' -ForegroundColor Green
Write-Host "Sauvegarde des anciens fichiers : $backup"
