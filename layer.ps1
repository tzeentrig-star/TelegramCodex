param([Parameter(Mandatory)][string]$Source,[Parameter(Mandatory)][string]$Name,[string]$Text='')
$ErrorActionPreference='Stop'
$src=(Get-Item -LiteralPath $Source).FullName
if([IO.Path]::GetExtension($src) -ne '.psd'){throw 'PSD required'}
$base=Join-Path (Split-Path -LiteralPath $src) ('edit-'+[guid]::NewGuid().ToString('N').Substring(0,10))
function ConvertTo-JsString([string]$s){return (ConvertTo-Json -InputObject $s -Compress)}
$ps=New-Object -ComObject Photoshop.Application
$script=@"
(function(){
var file=new File($(ConvertTo-JsString $src)), old=app.displayDialogs;
for(var i=0;i<app.documents.length;i++){
 var current;try{current=app.documents[i].fullName.fsName;}catch(e){continue;}
 if(current.toLowerCase()===file.fsName.toLowerCase())throw Error('Close the PSD first');
}
app.displayDialogs=DialogModes.NO;
var doc;
try{
 doc=app.open(file);
 var layer=doc.artLayers.add(), value=$(ConvertTo-JsString $Text);
 if(value.length){
 layer.kind=LayerKind.TEXT;
 var t=layer.textItem,c=new SolidColor();
 c.rgb.hexValue='FF0000';t.contents=value;t.color=c;
 t.size=UnitValue(Math.max(8,doc.width.as('px')/10*72/doc.resolution),'pt');
 t.justification=Justification.CENTER;
 t.position=[UnitValue(doc.width.as('px')/2,'px'),UnitValue(doc.height.as('px')/2,'px')];
 var b=layer.bounds;
 layer.translate(UnitValue((doc.width.as('px')-b[0].as('px')-b[2].as('px'))/2,'px'),UnitValue((doc.height.as('px')-b[1].as('px')-b[3].as('px'))/2,'px'));
 }
 layer.name=$(ConvertTo-JsString $Name);
 var opt=new PhotoshopSaveOptions();opt.layers=true;
 doc.saveAs(new File($(ConvertTo-JsString "$base.psd")),opt,true);
 doc.flatten();
 if(doc.mode!=DocumentMode.RGB)doc.changeMode(ChangeMode.RGB);
 doc.bitsPerChannel=BitsPerChannelType.EIGHT;
 if(doc.width.as('px')>1800)doc.resizeImage(UnitValue(1800,'px'));
 doc.saveAs(new File($(ConvertTo-JsString "$base.png")),new PNGSaveOptions(),true);
}finally{if(doc)doc.close(SaveOptions.DONOTSAVECHANGES);app.displayDialogs=old;}
})();
"@
$null=$ps.DoJavaScript($script)
Write-Output "$base.psd"
Write-Output "$base.png"
