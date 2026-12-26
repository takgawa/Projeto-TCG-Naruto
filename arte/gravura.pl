# Gera os desenhos das cartas em estilo de gravura japonesa, em arte/svg/.
# Rodar na pasta do jogo: perl arte/gravura.pl
# O jogo usa cópias .webp de 120, 240 e 480 pixels de largura, na pasta imagens.
use strict; use warnings; no warnings 'qw'; srand(5);
mkdir 'arte/svg'; my $L='#221c1c';
my %C=(azul=>'#27405a',mar=>'#2f5673',verm=>'#b5301f',lar=>'#d06a2a',ocre=>'#e3b03c',ocre2=>'#c98f2a',papel=>'#e9dcc0',claro=>'#f3e8cf',verde=>'#5d7350',verde2=>'#3f5a48',pele=>'#f0cfa3',pele2=>'#dfb183',cinza=>'#8b9196',prata=>'#c9cdc8',preto=>'#2c2a33',roxo=>'#5b4672',marrom=>'#6e4428',marrom2=>'#8d5a33',areia=>'#d2ab68',areia2=>'#b78546',rosa=>'#d98a8c');
sub P { my($d,$f,$w,$x)=@_; $w=5 unless defined $w; $f=$C{$f}||$f; my $s=$w?qq{stroke="$L" stroke-width="$w"}:''; qq{<path d="$d" fill="$f" $s @{[$x||'']}/>} }
sub Li { my($d,$w,$c)=@_; $c=$C{$c||''}||$c||$L; $w||=3; qq{<path d="$d" fill="none" stroke="$c" stroke-width="$w"/>} }
sub Ci { my($x,$y,$r,$f,$w)=@_; $w=5 unless defined $w; $f=$C{$f}||$f; my $s=$w?qq{stroke="$L" stroke-width="$w"}:''; qq{<circle cx="$x" cy="$y" r="$r" fill="$f" $s/>} }
sub G { my($t,@c)=@_; qq{<g transform="$t">@c</g>} }
sub so { G('matrix(-1 0 0 1 480 0)',@_) }
sub esp { my $x=join '',@_; $x.so($x) }
sub r { my($a,$b)=@_; int($a+rand($b-$a)) }
sub pontas { my($s,$cx,$cy,$f)=@_; my @n=$s=~/(-?\d+)/g; my @p; push @p,[splice @n,0,2] while @n; my $d="M$p[0][0] $p[0][1]"; for my $i(1..$#p){ my $mx=($p[$i-1][0]+$p[$i][0])/2; my $my=($p[$i-1][1]+$p[$i][1])/2; $d.=sprintf 'Q%d %d %d %d',$mx+($cx-$mx)*$f,$my+($cy-$my)*$f,@{$p[$i]} } $d.'Z' }

# ---------- papel, céu, sol e selo
our $SELO=Li('M24 37C20 31 30 29 32 37C34 48 15 48 15 35C15 20 39 20 39 39',5,'claro');
sub carta { my($id,$ceu,$sol,@c)=@_; my($a,$b,$k)=map{$C{$_}||$_}@$ceu; my $s=$sol?Ci(@{$sol}[1,2,3],$sol->[0],0):'';
 my $selo=G('translate(404 150)','<rect width="46" height="70" rx="4" fill="#b5301f"/>',$SELO);
 open my $f,'>:raw',"arte/svg/$id.svg" or die $!;
 print $f qq{<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640" width="480" height="640" stroke-linejoin="round" stroke-linecap="round"><defs><linearGradient id="ceu" y1="0" y2="1" x2="0"><stop offset="0" stop-color="$a"/><stop offset=".34" stop-color="$b"/><stop offset=".64" stop-color="$k"/></linearGradient><filter id="tinta" x="-.05" y="-.05" width="1.1" height="1.1"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="papel" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".02 .55" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .13  0 0 0 0 .07  0 0 0 1.5 -.74"/></filter></defs><rect width="480" height="640" fill="url(#ceu)"/><g filter="url(#tinta)">$s@{[join '',@c]}$selo</g><rect width="480" height="640" filter="url(#papel)" opacity=".5"/></svg>}; close $f }
my %S=(dia=>['#1f3f5c','#8fa9a6','papel'],tarde=>['#7a2a22','#d98a55','papel'],noite=>['#0f1a2c','#24405c','#5f7f8c'],areia=>['#8a5a30','#d9b27a','#efdcb4'],mata=>['#2d4a3c','#8fa888','papel'],roxo=>['#2b2044','#7a6796','#d9cbc4'],sangue=>['#1c1218','#6d1f1c','#b5301f'],rosa=>['#8a4a5c','#e0a9a2','papel'],cinza=>['#3d4650','#9aa3a3','papel']);
my @SOL=(240,250,200);

# ---------- motivos de fundo e de frente
sub ondas { my($a,$b,$y)=@_; $y||=600; join '',map{ my $x=$_*96-60; my $yy=$y+($_%2)*14; my $i=$_; map{ Ci($x,$yy,70-$_*17,$_%2?$b:$a,3) }0..3 }0..6 }
sub dunas { my($a,$b)=@_; P('M-20 590C60 540 140 556 210 580C290 606 380 540 500 566V680H-20Z',$a,4).P('M-20 630C80 590 180 606 260 622C340 636 420 600 500 614V680H-20Z',$b,4).Li('M40 582C80 566 120 566 160 578M330 580C370 562 410 558 446 566',2.5) }
sub nuvem { my($x,$y,$e,$c)=@_; G("translate($x $y) scale($e)",P('M-90 20C-110 20 -112 -8 -90 -8C-92 -34 -56 -40 -46 -22C-34 -50 10 -48 14 -20C30 -36 62 -26 58 -4C84 -8 92 20 70 20Z',$c||'claro',4),Li('M-70 6C-60 -6 -44 -2 -44 8M-20 0C-10 -14 10 -8 8 4M36 6C42 -4 56 -2 56 8',3)) }
sub chamas { my($a,$b)=@_; join('',map{ my $x=$_*80-30; my $h=$_%2?0:-34; P("M@{[$x-50]} 680C@{[$x-60]} @{[600+$h]} @{[$x-20]} @{[590+$h]} @{[$x-14]} @{[528+$h]}C@{[$x+18]} @{[556+$h]} @{[$x+8]} @{[584+$h]} @{[$x+20]} @{[592+$h]}C@{[$x+34]} @{[580+$h]} @{[$x+30]} @{[566+$h]} @{[$x+36]} @{[556+$h]}C@{[$x+66]} @{[600+$h]} @{[$x+60]} 640 @{[$x+50]} 680Z",$_%2?$a:$b,4) }0..7) }
sub folhas { my($n,$c)=@_; join '',map{ my($x,$y,$a)=(r(10,470),r(130,560),r(0,360)); ($x>120&&$x<360)?():G("translate($x $y) rotate($a)",P('M0 -16C12 -8 12 8 0 16C-12 8 -12 -8 0 -16Z',$c,3),Li('M0 -12V20',2)) }1..$n }
sub montes { my($a,$b)=@_; P('M-20 470L90 300L150 370L210 330L300 450L390 290L500 460V680H-20Z',$a,4).P('M62 344L90 300L118 334L102 344L90 334L78 350ZM364 336L390 290L420 336L404 330L390 344L378 330Z',$b,3) }
sub bambu { my($c)=@_; join '',map{ my $x=$_; P("M$x -20H@{[$x+24]}V680H${x}Z",$c,4).join('',map{Li("M@{[$x-3]} ${_}H@{[$x+27]}",5)}(60,190,330,470,590)).P("M@{[$x+24]} 190C@{[$x+60]} 176 @{[$x+74]} 196 @{[$x+92]} 226C@{[$x+60]} 222 @{[$x+40]} 214 @{[$x+24]} 190Z",$c,3) }(20,70,420) }
sub corvo { my($x,$y,$e)=@_; my $c='#17151a'; G("translate($x $y) scale($e)",P('M-8 2C-22 -30 -48 -46 -82 -44L-66 -34L-78 -30L-60 -22L-68 -14L-48 -10L-52 0L-30 2L-14 14Z',$c,2),P('M10 0C20 -34 40 -54 70 -60L60 -46L70 -44L56 -32L62 -26L44 -18L46 -8L28 -4L16 10Z',$c,2),P('M-44 30L-60 26L-58 36L-64 44L-34 40C-10 38 14 26 26 12C34 14 42 8 42 0L56 -2L40 -12C30 -18 18 -12 14 -4C2 0 -24 14 -44 30Z',$c,2),Ci(32,-4,3,'verm',0)) }
sub raio { my($d)=@_; Li($d,13).Li($d,7,'claro') }

# ---------- corpo
my $OMB='M24 660C34 540 96 496 184 466L240 522L296 466C384 496 446 540 456 660Z';
sub pescoco { P('M200 396V482Q240 510 280 482V396Z',$_[0]||'pele2') }
sub corpo { my($t,$a,$b)=@_; $a||='azul'; $b||='claro';
 return P($OMB,$a).P('M112 660L126 506L188 468L240 530L292 468L354 506L368 660Z','verde').P('M188 468C170 454 164 440 164 428C200 462 280 462 316 428C316 440 310 454 292 468L240 512Z','verde2').Li('M240 512V660',4).esp(P('M140 566H206V610H140Z','verde2',4),Li('M140 580H206',3)) if $t eq 'colete';
 return P($OMB,$a).P('M126 660L142 500L188 468L240 520L300 466L350 500L346 660Z',$b).P('M188 468C172 452 168 440 170 430C206 458 276 458 312 430L300 466L240 510Z',$b).Li('M286 486L204 660',5).P('M152 560H198V602H152Z','areia2',4) if $t eq 'areia';
 return P($OMB,$a).esp(P('M240 548L236 660H146C150 590 132 508 146 424C182 444 200 474 240 548Z',$b)).Li('M240 548V660') if $t eq 'gola';
 return P($OMB,$a).P('M184 466L240 660L296 466Q240 512 184 466Z',$_[3]||'azul').esp(P('M186 462L142 432C130 462 138 492 152 514L222 612Z',$b)) if $t eq 'manto';
 return P($OMB,$a).P('M190 466L240 560L290 466Q240 500 190 466Z',$b).P('M300 460L324 482C300 560 250 620 190 660H150C220 600 280 540 300 460Z',$b).P('M180 460L156 482C176 540 210 580 246 606L262 584C222 552 194 510 180 460Z',$b) if $t eq 'kimono';
 return P($OMB,$a).P('M188 466Q240 520 292 466L304 482Q240 548 176 482Z',$b).Li('M92 660C96 600 92 570 84 548M388 660C384 600 388 570 396 548') if $t eq 'camisa';
 return P($OMB,$a).P('M130 660L140 496L184 468C200 500 280 500 296 468L340 496L350 660Z',$b).Li('M140 540H340M136 584H344M134 626H346',4).esp(P('M140 500C120 490 96 500 80 526C100 540 124 540 142 534Z',$b)) if $t eq 'anbu';
 '' }

# ---------- cabeça
my $ROSTO='M150 250C148 322 160 372 196 408C214 426 230 436 240 436C250 436 266 426 284 408C320 372 332 322 330 250C326 176 154 176 150 250Z';
my $GORDO='M138 250C128 320 134 380 178 414C200 430 222 438 240 438C258 438 280 430 302 414C346 380 352 320 342 250C334 172 146 172 138 250Z';
my %T=(
 espeto=>'M140 344C122 338 112 330 104 316L122 296C104 294 88 286 74 272L106 246C86 238 72 224 62 204L112 196C100 180 92 158 90 132L144 152C142 130 146 106 156 86L200 130C208 108 220 86 238 68C250 88 264 108 276 130C290 114 306 98 328 86C330 108 332 130 330 150L390 132C386 156 378 178 366 196L418 204C406 226 392 240 374 248L406 274C392 288 378 294 360 296L376 320C366 332 354 340 340 344Z',
 minato=>pontas('132 366 98 344 110 312 62 300 98 264 44 234 96 210 52 148 114 158 102 88 166 124 186 48 232 102 284 40 300 114 368 74 358 148 424 136 388 204 436 234 384 264 418 300 370 312 382 344 348 366',240,230,.10),
 sasuke=>pontas('136 372 104 340 116 300 70 286 102 248 46 212 104 194 64 134 126 142 116 78 176 114 204 52 244 100 300 50 314 112 378 76 366 142 428 132 386 196 440 216 382 250 410 288 364 300 376 340 344 372',240,230,.08),
 gaara=>pontas('138 312 104 312 118 270 78 262 108 224 74 186 120 178 106 124 158 140 170 84 214 120 246 70 274 120 324 86 328 142 380 130 364 182 408 194 372 226 400 266 362 270 374 312 342 312',240,230,.08),
 bravio=>pontas('150 470 108 440 122 400 76 384 104 340 54 312 96 280 44 236 98 214 58 150 122 158 116 86 176 120 206 58 244 106 288 54 308 118 368 82 362 154 424 146 384 210 438 232 386 276 428 308 378 336 406 380 360 396 374 436 330 470',240,260,.10),
 curto=>'M136 300C104 240 108 146 160 110C206 76 274 76 320 110C372 146 376 240 344 300Z',
 medio=>'M140 404C100 370 100 290 110 226C120 128 176 88 240 88C304 88 360 128 370 226C380 290 380 370 340 404C320 410 160 410 140 404Z',
 longo=>'M126 520C92 430 96 330 106 246C112 128 170 84 240 84C310 84 368 128 374 246C384 330 388 430 354 520C330 530 300 510 296 470H184C180 510 150 530 126 520Z',
 tigela=>'M134 326C104 296 104 184 140 136C182 80 298 80 340 136C376 184 376 296 346 326Z');
my %F=(
 pontas=>'M144 246C136 214 138 180 152 154L182 132L240 116L298 132L328 154C342 180 344 214 336 246C330 232 324 220 314 208C312 222 306 236 296 250C292 234 286 218 276 204C272 222 264 240 250 256C246 238 242 222 234 206C228 222 220 236 206 250C204 234 200 220 192 208C188 222 182 236 172 248C170 236 166 224 162 214C156 224 150 234 144 246Z',
 curta=>'M146 250C132 190 156 124 240 120C324 124 348 190 334 250C328 216 312 198 286 190C256 184 224 184 194 190C168 198 152 216 146 250Z',
 ericada=>pontas('146 250 136 206 154 204 142 160 180 168 184 118 222 146 246 100 268 146 304 116 306 164 340 158 328 204 344 208 334 250 318 212 288 198 240 194 192 198 162 212 146 250',240,230,.05),
 lado=>'M142 256C130 170 180 116 250 118C324 122 350 180 338 264C326 226 304 206 276 198C282 214 278 228 266 240C244 214 214 208 190 218C168 226 152 240 142 256Z',
 olho=>'M140 256C130 160 188 114 250 118C318 122 348 180 338 256C326 222 300 202 272 196C264 252 242 322 192 362C152 336 140 296 140 256Z',
 tigela=>'M138 266C130 176 168 116 240 114C312 116 350 176 342 266C300 240 180 240 138 266Z',
 gaara=>pontas('146 256 142 194 178 156 240 142 302 156 338 194 334 256 316 214 296 230 280 192 256 208 236 184 212 216 196 196 178 242 166 216 146 256',240,150,.04));
my $PART='M240 118C186 116 146 154 138 220C126 290 130 350 142 404C160 384 164 336 168 292C174 240 204 204 240 176Z';
my $MECHA='M164 190C132 226 122 290 134 344L120 402L156 424C168 380 162 330 180 270L200 212Z';
my $FIOS=Li('M172 128C166 146 164 160 164 176M206 122C202 142 202 156 204 172M240 120V166M274 122C278 142 278 156 276 172M308 128C314 146 316 160 316 176',2.6);
my %OLHO=(
 normal=>['M168 322Q196 302 226 328Q200 342 168 322Z','M160 318Q194 294 232 330',10],
 bravo=>['M168 316Q200 308 226 334Q192 342 168 316Z','M160 312Q198 302 232 338',9],
 fino=>['M170 324Q198 314 224 328Q198 336 170 324Z','M162 322Q196 308 230 330',7],
 crianca=>['M168 322C172 292 218 290 224 324C218 348 176 348 168 322Z','M160 318C170 286 216 282 232 322',15],
 meigo=>['M168 324C176 300 212 298 226 328C212 342 180 342 168 324Z','M156 314Q190 286 232 328',12]);
sub olhos { my($t,$iris,%o)=@_; return Li('M164 326Q196 300 228 326M252 326Q284 300 316 326',7) if $t eq 'fechado'; my($d,$c,$rr)=@{$OLHO{$t}}; $iris=$C{$iris}||$iris;
 my $i=Ci(200,323,$rr,$iris,0); my $pp=$o{pupila}||'redonda';
 $i.=Ci(200,323,$rr*.45,$L,0) if $pp eq 'redonda'; $i.=Li("M200 @{[323-$rr]}V@{[323+$rr]}",4) if $pp eq 'fenda';
 $i.=Ci(200,323,3,$L,0).join('',map{ G("rotate($_ 200 323)",Ci(200,323-$rr*.62,2.6,$L,0)) }(0,120,240)) if $pp eq 'sharingan';
 $i.=Li('M190 323a10 10 0 1 0 20 0a10 10 0 1 0 -20 0',2) if $pp eq 'anel';
 $i.=P("M188 316H212V329H188Z",$L,0) if $pp eq "barra"; $i.=G("translate(200 323) scale(".($rr/64).")",mange()) if $pp eq "mangekyo";
 $i.=Ci(195,317,$rr*.28,'claro',0) if $t eq 'crianca'||$t eq 'meigo';
 my $w=$o{sombra}?P('M156 312Q194 272 236 330Q214 356 190 350Q164 340 156 312Z',$C{$o{sombra}}||$o{sombra},0):'';
 my $b=$o{sobr}||'normal'; my $cs=$C{$o{cs}||''}||$o{cs}||$L; my $gr=$o{gr}||9;
 my $s=$b eq 'nada'?'':Li({normal=>'M164 292Q194 278 226 296',brava=>'M162 286L230 308',alta=>'M164 280Q194 264 224 282',triste=>'M166 298Q194 284 222 284'}->{$b},$gr,$cs);
 my $cil=($t eq 'meigo')?Li('M162 316L150 308',4):''; my $id='k'.int rand 1e6;
 esp($w.P($d,'claro',0).qq{<clipPath id="$id"><path d="$d"/></clipPath><g clip-path="url(#$id)">$i</g>}.Li($c,7).$cil.$s) }
my $NARIZ=Li('M246 338Q240 356 230 366Q238 372 248 368',3.5);
my %BOCA=(seria=>Li('M208 398Q240 392 272 398',5),sorriso=>Li('M204 392Q240 412 276 390',5),torta=>Li('M212 398Q244 402 270 390',5),brava=>Li('M210 402Q240 390 270 402',5),
 riso=>P('M200 386Q240 398 280 386Q272 420 240 420Q208 420 200 386Z','#7a1f1a',5).P('M208 390Q240 400 272 390L268 399Q240 408 212 399Z','claro',2),
 presas=>Li('M206 394Q240 386 276 392',5).P('M214 393L220 405L227 391ZM254 390L261 404L267 392Z','claro',2),
 labios=>P('M218 396Q230 386 240 392Q250 386 262 396Q240 412 218 396Z','verm',3),nada=>'');
sub placa { my $v=shift; P('M182 228Q240 212 298 228L297 260Q240 244 183 260Z','#cfcab8',4).($v eq 'areia'?Li('M230 224L250 224L232 246H252',3.5):$v eq 'folha'?Li('M242 236C237 232 246 227 250 234C253 243 232 246 230 234L224 244',3.5):'') }
sub faixa { my($c,$v)=@_; P('M148 236Q240 204 332 236L331 274Q240 242 149 274Z',$c||'azul').placa($v||'folha') }
sub bandana { my($c,$v)=@_; P('M140 276C126 160 176 106 240 106C304 106 354 160 340 276C300 244 180 244 140 276Z',$c||'azul').Li('M160 160Q240 120 320 160M150 200Q200 180 240 180M330 200Q290 180 250 180',3).placa($v||'folha') }
sub cabeca { my(%o)=@_; my $pe=$o{pele}||'pele'; my $h=$C{$o{cab}||''}||$o{cab}||'#4a3324'; my $h2=$C{$o{cab2}||''}||$o{cab2}||$h; my $r=$o{gordo}?$GORDO:$ROSTO;
 ($o{tras}?P($T{$o{tras}},$h2):'').($o{antes}||'').pescoco($o{pesc}).($o{corpo}||'')
 .($o{semorelha}?'':esp(P('M152 296C130 280 122 306 134 330C140 346 152 350 160 342Z',$pe))).P($r,$pe).($o{marca0}||'')
 .($o{olhos}||'').($o{nariz}||$NARIZ).$BOCA{$o{boca}||'seria'}.($o{marca}||'').($o{faixa}||'')
 .($o{mecha}?esp(P($MECHA,$h)):'').($o{part}?esp(P($PART,$h)).esp(Li('M214 134C176 150 158 190 152 250M150 280C146 320 146 350 148 372',2.6)):'')
 .($o{fr}?P($F{$o{fr}},$h).($o{semfios}?'':$FIOS):'').($o{depois}||'') }
sub kunai { my($t,$c)=@_; G($t,P('M0 -112L24 -30L0 -4L-24 -30Z',$c||'cinza',5),Li('M0 -100V-10',3),P('M-7 -6H7V50H-7Z','#7a5a3a',4),Li('M-7 8L7 16M-7 22L7 30M-7 36L7 44',2.5),Ci(0,64,12,'none',6)) }
sub espada { my $t=shift; G($t,P('M-9 -40L-7 -330Q0 -356 9 -330L9 -40Z','prata',4),Li('M3 -60V-320',2),P('M-26 -40H26V-28H-26Z','ocre2',4),P('M-9 -28H9V66H-9Z','#3a2a30',4),Li('M-9 -14L9 -2M-9 6L9 18M-9 26L9 38M-9 46L9 58',3,'papel')) }
sub lanca { my $t=shift; G($t,P('M-6 -200H6V400H-6Z','marrom2',4),P('M0 -300L24 -226L6 -196H-6L-24 -226Z','prata',5),Li('M0 -284V-206',3),P('M-14 -196H14V-176H-14Z','verm',4)) }
my $BIG=esp(Li('M154 346L194 354M158 366L196 370M168 388L200 384',4)); my $PRESA=esp(P('M166 344L196 346L178 398Z','verm',3));
sub chapeu { my($c)=@_; P('M52 262L240 92L428 262C370 284 110 284 52 262Z','claro').P('M178 270L240 92L302 270C262 275 218 275 178 270Z',$c).Li('M240 92L120 272M240 92L360 272',3).Li('M220 212H260M240 190V244M224 232L256 244',5,'claro') }

# ================= PERSONAGENS =================
my $SELOFOGO='folha';
my $LUA='#efe6c8';
sub leque { my($t)=@_; G($t,P('M-34 0A34 34 0 0 1 34 0Z','verm',4),P('M-34 0A34 34 0 0 0 34 0Z','claro',4),P('M-5 32H5V62H-5Z','claro',4)) }

carta('fogo-minato-namikaze-quarto-hokage',$S{dia},['#f0d27a',@SOL],nuvem(70,250,.8),nuvem(420,330,.7),kunai('translate(70 330) rotate(-22)','ocre'),
 cabeca(tras=>'minato',cab=>'ocre',cab2=>'ocre2',corpo=>corpo('manto','claro','claro','verde').esp(P('M24 660C26 610 36 580 52 556L70 598L92 546L112 604L136 562L152 660Z','verm')),
 olhos=>olhos('normal','#2f6fa8',cs=>'#7a5210'),boca=>'sorriso',faixa=>faixa(),mecha=>1,fr=>'pontas'));

my $CAUDA=P('M130 640C30 580 -4 480 28 392C44 346 84 336 96 366C104 390 76 398 74 382C40 440 70 520 170 560Z','#c8482a').Li('M52 420C44 490 80 550 140 588',5,'papel');
carta('fogo-naruto-uzumaki-jinchuriki-da-kyubi',$S{dia},['#c13a24',240,236,206],esp($CAUDA),
 cabeca(tras=>'espeto',cab=>'ocre',cab2=>'ocre2',corpo=>corpo('manto','lar','claro'),olhos=>olhos('bravo','verm',pupila=>'fenda',sobr=>'brava'),marca=>$BIG,boca=>'presas',faixa=>faixa(),fr=>'pontas'),ondas('mar','papel'));

carta('fogo-naruto-uzumaki-genin',$S{dia},['#e08a3a',@SOL],folhas(26,'verde'),
 cabeca(tras=>'espeto',cab=>'#efc04a',cab2=>'ocre2',corpo=>corpo('manto','lar','claro').esp(P('M24 660C28 580 60 530 120 500L140 520C96 550 76 600 74 660Z','azul')),olhos=>olhos('crianca','#2f6fa8',cs=>'#7a5210'),marca=>$BIG,boca=>'riso',faixa=>faixa(),fr=>'pontas'));

{ my @n=(tras=>'espeto',cab=>'ocre',cab2=>'ocre2',olhos=>olhos('crianca','#2f6fa8',cs=>'#7a5210'),marca=>$BIG,faixa=>faixa(),fr=>'pontas');
 my $cl=sub{ my($t,$b)=@_; G($t,cabeca(@n,corpo=>corpo('manto','lar','claro'),boca=>$b)) };
 carta('ficha-clone-das-sombras',$S{cinza},['#d98a55',@SOL],'<g opacity=".8">'.$cl->('translate(-70 60) scale(.72)','sorriso').$cl->('translate(204 60) scale(.72)','sorriso').'</g>',$cl->('translate(26 130) scale(.89)','riso'),nuvem(50,590,1.2),nuvem(250,622,1.3),nuvem(440,590,1.2)); }

{ my $RA=raio('M60 120L96 200L64 236L118 330').raio('M424 230L392 300L428 336L388 420');
 carta('fogo-sasuke-uchiha-genin',$S{roxo},['#d9cbe0',@SOL],$RA,
 cabeca(tras=>'sasuke',cab=>'#2a2d48',cab2=>'#1f2138',corpo=>corpo('gola','azul','#345a86'),olhos=>olhos('bravo','verm',pupila=>'sharingan',sobr=>'brava'),boca=>'brava',faixa=>faixa(),mecha=>1,fr=>'pontas',semfios=>1,depois=>Li('M206 122L212 166M280 118L270 164',3,'#7a86b0'))); }

carta('vento-gaara-kazekage',$S{areia},['#c8502c',@SOL],G('rotate(24 392 470)',P('M392 360C362 360 356 392 368 410C330 426 322 508 352 544H432C462 508 454 426 416 410C428 392 422 360 392 360Z','areia'),Li('M360 412H424M340 478Q392 502 446 478',4)),
 cabeca(tras=>'gaara',cab=>'#a83a24',cab2=>'#86291c',pele=>'#f3dcbc',corpo=>corpo('manto','#6d2430','#8a3a40','preto'),olhos=>olhos('normal','#7fb8a8',pupila=>'nada',sombra=>'#221c1c',sobr=>'nada'),boca=>'seria',fr=>'gaara',
 depois=>G('translate(-14 6) scale(1.02)',Li('M262 226L294 222M266 236L262 246M278 232V242M292 232L298 242M260 252Q278 244 298 250M272 256L262 276M268 262L290 260Q282 274 262 284M272 266L298 284',6,'verm'))),dunas('areia','#e0bd7c'));

carta('fogo-choji-akimichi-genin',$S{tarde},['#e3b03c',@SOL],
 cabeca(gordo=>1,tras=>'bravio',cab=>'#a85a2c',cab2=>'#8a4420',corpo=>corpo('camisa','verde','claro'),olhos=>olhos('crianca','marrom'),boca=>'riso',
 marca=>esp(G('translate(166 384)',Li('M0 0C-4 -8 10 -12 14 -2C18 12 -14 16 -16 -2C-16 -20 18 -24 26 -8',4,'verm'))),faixa=>P('M138 262C140 190 170 150 240 150C310 150 340 190 342 262C300 222 180 222 138 262Z','azul').placa('folha')),
 G('translate(372 560) rotate(12)',P('M-52 -76L52 -76L60 80H-60Z','ocre'),P('M-52 -76L-40 -92L-26 -78L-12 -94L2 -78L16 -94L30 -78L42 -92L52 -76Z','claro',4),Ci(0,4,30,'verm',4),Li('M-14 4H14M0 -10V18',6,'claro')));

carta('fogo-choza-akimichi-jonin',$S{tarde},['#c13a24',@SOL],G('rotate(28 240 420)',P('M-10 -20H10V760H-10Z','marrom2',5,'transform="translate(400 -60)"').P('M384 -20H416V70H384Z','ocre2',4)),
 cabeca(gordo=>1,tras=>'longo',cab=>'#8e3a22',cab2=>'#7a2e1c',corpo=>corpo('camisa','#7a2a22','claro').esp(P('M60 560C80 520 120 500 160 500L176 660H60Z','cinza'),Li('M70 580H168M66 616H170',4)),olhos=>olhos('fino','marrom',gr=>13),boca=>'riso',
 marca=>esp(Li('M160 356L196 362M160 376L194 380',6,'roxo')),faixa=>faixa(),fr=>'ericada'));

carta('fogo-fugaku-uchiha-chefe-da-policia',$S{noite},['#c13a24',@SOL],leque('translate(76 260) scale(1.3)'),
 cabeca(tras=>'medio',cab=>'#3d2c2a',corpo=>corpo('colete','preto').esp(P('M186 470C166 452 158 430 160 416C190 440 200 456 214 492Z','preto')),olhos=>olhos('fino',$L,sobr=>'brava',gr=>11),boca=>'brava',marca=>esp(Li('M196 346L178 366M174 392Q182 402 182 414',3)),fr=>'curta'));

carta('fogo-gamakichi-sapo-jovem',$S{mata},['#e3b03c',@SOL],bambu('#8fa66a'),
 P('M60 660C50 520 110 440 240 440C370 440 430 520 420 660Z','#e07a34').P('M150 660C140 560 180 500 240 500C300 500 340 560 330 660Z','claro').P('M96 660C90 560 120 480 190 456L166 660Z','azul').so(P('M96 660C90 560 120 480 190 456L166 660Z','azul')),
 P('M60 360C50 290 90 250 130 240C140 190 200 180 220 226H260C280 180 340 190 350 240C390 250 430 290 420 360C410 450 330 490 240 490C150 490 70 450 60 360Z','#e07a34').P('M84 376C140 440 340 440 396 376C390 450 320 480 240 480C160 480 90 450 84 376Z','claro',4),
 esp(Ci(172,246,46,'#5a4a86'),Ci(172,246,32,'claro',4),P('M144 246H200V254H144Z',$L,0),P('M206 300C220 290 230 296 230 304','none',4)),Li('M70 366C140 420 340 420 410 366',6),esp(P('M104 330C120 316 140 320 146 336C130 344 114 342 104 330Z','#5a4a86',3)),folhas(12,'verde'));

carta('fogo-genin-da-academia',$S{dia},['#8fa66a',@SOL],folhas(20,'verde'),
 cabeca(tras=>'curto',cab=>'#6e4428',corpo=>corpo('camisa','#c98f2a','claro'),olhos=>olhos('crianca','marrom',sobr=>'alta'),boca=>'riso',faixa=>faixa('verm'),fr=>'ericada'),
 G('translate(372 560) rotate(-20)',P('M-70 -26H70V26H-70Z','claro'),Ci(-70,0,28,'ocre2'),Ci(70,0,28,'ocre2'),P('M-14 -26H14V26H-14Z','verm',4)));

carta('fogo-genma-shiranui-guarda-do-hokage',$S{dia},['#d98a55',@SOL],folhas(18,'ocre2'),
 cabeca(tras=>'medio',cab=>'#8d5a33',corpo=>corpo('colete'),olhos=>olhos('fino','marrom'),boca=>'torta',faixa=>bandana(),depois=>Li('M262 402L372 436',8).Li('M264 402L370 435',4,'prata')));

carta('fogo-hayate-gekko-examinador',$S{noite},[$LUA,@SOL],espada('translate(396 420) rotate(28)'),
 cabeca(tras=>'medio',cab=>'#3a2c30',pele=>'#e9d3b4',corpo=>corpo('colete'),olhos=>olhos('fino',$L,sombra=>'#b08f80',sobr=>'triste'),boca=>'seria',faixa=>bandana(),depois=>P('M270 262C320 270 344 320 336 392C312 380 300 340 292 300Z','#3a2c30')));

carta('fogo-iruka-umino-chunin',$S{dia},['#e3b03c',@SOL],
 cabeca(antes=>P('M210 120C180 60 200 20 184 0C220 8 232 30 240 46C250 24 276 10 300 6C284 34 300 66 268 120Z','#5a3a28'),tras=>'curto',cab=>'#5a3a28',pele=>'#e3b98a',corpo=>corpo('colete'),olhos=>olhos('normal','marrom'),boca=>'sorriso',marca=>Li('M192 356Q240 344 288 356',7,'#a35a3a').Li('M216 346V360M264 346V360',3,'#a35a3a'),faixa=>faixa(),fr=>'curta',semfios=>1),folhas(16,'verde'));

{ my $nv=sub{ my($x,$y,$e)=@_; G("translate($x $y) scale($e)",P('M-60 14C-78 14 -78 -10 -60 -10C-60 -34 -30 -36 -24 -18C-14 -40 22 -36 22 -12C40 -24 62 -12 56 14Z','verm',4),Li('M-52 8H50',3,'claro')) };
 my @it=(tras=>'medio',cab=>'#23222e',part=>1,pele=>'#ecd2ae');
 carta('fogo-itachi-uchiha-akatsuki',$S{sangue},['#b5301f',240,250,206],corvo(80,230,.9),corvo(410,300,.8),corvo(66,400,.7),
 cabeca(@it,corpo=>corpo('gola','preto','preto').$nv->(110,590,.8).$nv->(366,600,.8).$nv->(196,640,.5),olhos=>olhos('bravo','verm',pupila=>'sharingan',sobr=>'normal',gr=>6),boca=>'seria',marca=>esp(Li('M206 344L176 384',4)),faixa=>faixa($L).Li('M186 250L296 238',5)));
 carta('fogo-itachi-uchiha-renegado',$S{noite},[$LUA,@SOL],corvo(74,220,1),corvo(420,250,.9),corvo(60,360,.7),corvo(424,400,.7),corvo(100,450,.5),espada('translate(400 450) rotate(24)'),
 cabeca(@it,corpo=>corpo('anbu','preto','cinza'),olhos=>olhos('fino','verm',pupila=>'sharingan',sobr=>'triste',gr=>6),boca=>'seria',marca=>esp(Li('M206 344L176 384',4)))); }

carta('fogo-iwashi-tatami-guarda-do-hokage',$S{dia},['#8fa66a',@SOL],kunai('translate(76 350) rotate(-16)'),
 cabeca(tras=>'curto',cab=>'#3a2c26',pele=>'#e3b98a',corpo=>corpo('colete'),olhos=>olhos('normal','marrom',sobr=>'brava',gr=>11),boca=>'seria',marca=>P('M212 414C230 408 250 408 268 414C262 430 250 442 240 442C230 442 218 430 212 414Z','#3a2c26',3),faixa=>faixa(),fr=>'ericada'));

carta('fogo-kakashi-hatake-anbu',$S{noite},[$LUA,@SOL],raio('M56 130L96 210L60 250L112 350'),
 cabeca(tras=>'bravio',cab=>'#c3c8c6',cab2=>'#a3aaac',corpo=>corpo('anbu','azul','cinza'),nariz=>'',boca=>'nada',olhos=>olhos('fino',$L).P('M256 328Q284 312 312 324Q284 340 256 328Z','claro',0).Ci(282,325,10,'verm',0).Ci(282,325,4,$L,0).Li('M250 330Q284 304 318 322',7).Li('M290 276L278 366',5,'#8a3a2a'),
 marca=>P('M149 326C170 346 210 350 240 340C270 350 310 346 331 326C326 366 312 388 284 408C266 426 250 436 240 436C230 436 214 426 196 408C166 386 154 366 149 326Z','#2f4058'),faixa=>faixa(),fr=>'ericada',
 depois=>G('translate(92 214) rotate(-16)',P('M-50 -40L-40 -84L-14 -58H14L40 -84L50 -40C56 10 30 50 0 62C-30 50 -56 10 -50 -40Z','claro'),esp0('M-34 -14Q-20 -24 -8 -8Q-20 -4 -34 -14Z'),Li('M-30 10L-14 20M30 10L14 20M-10 38Q0 44 10 38',5,'verm'))));
sub esp0 { my $d=shift; P($d,$L,0).qq{<g transform="scale(-1 1)">@{[P($d,$L,0)]}</g>} }

carta('fogo-kiba-inuzuka-genin',$S{mata},['#d98a55',@SOL],
 '<g transform="translate(0 62)">',P('M88 660C60 420 110 250 240 230C370 250 420 420 392 660Z','cinza').join('',map{Li($_,4)}('M100 480L84 500L104 512L86 536','M380 480L396 500L376 512L394 536')),
 cabeca(tras=>'espeto',cab=>'#5c3a26',pele=>'#e3b98a',corpo=>corpo('manto','cinza','claro','preto'),olhos=>olhos('bravo','marrom',pupila=>'fenda',sobr=>'brava'),boca=>'riso',marca=>$PRESA,faixa=>faixa(),fr=>'pontas',
 depois=>G('translate(240 118)',P('M-74 34C-90 -20 -50 -58 0 -58C50 -58 90 -20 74 34C50 50 -50 50 -74 34Z','claro'),esp1(P('M-62 -34C-96 -30 -104 10 -88 34C-66 26 -56 0 -46 -24Z','#a8774a')),esp1(Li('M-34 -8Q-24 -18 -14 -8',5)),P('M-10 2H10L0 14Z',$L,2),Li('M0 14Q-8 26 -18 20M0 14Q8 26 18 20',4))),'</g>');
sub esp1 { my $x=shift; $x.qq{<g transform="scale(-1 1)">$x</g>} }

carta('fogo-konohamaru-sarutobi-aprendiz',$S{dia},['#d98a55',@SOL],folhas(18,'verde'),
 cabeca(tras=>'espeto',cab=>'#6a4630',corpo=>corpo('liso').P($OMB,'ocre2').P('M150 470C180 440 300 440 330 470C350 500 340 520 300 524C260 536 200 534 170 522C136 512 134 490 150 470Z','#5f86a6').P('M296 500L350 520C340 570 380 600 400 660H320C320 610 290 560 296 500Z','#5f86a6').Li('M170 486Q240 512 312 484M312 540L356 556M322 590L374 606',4),
 olhos=>olhos('crianca',$L,sobr=>'brava'),boca=>'riso',marca=>P('M230 390H244V402H230Z',$L,0),faixa=>faixa(),fr=>'ericada'));

{ my $K=cabeca(tras=>'bravio',cab=>'#26242e',corpo=>corpo('colete'),olhos=>olhos('normal',$L,sobr=>'brava'),nariz=>'',boca=>'sorriso',marca=>P('M186 340Q240 330 294 340L296 366Q240 356 184 366Z','claro',4).Li('M206 338V362M274 338V362',3).P('M224 416H256V430H224Z','claro',3),faixa=>faixa(),fr=>'ericada');
 my $I=cabeca(tras=>'medio',cab=>'#7a4e30',corpo=>corpo('colete'),olhos=>olhos('normal','marrom'),boca=>'seria',faixa=>bandana(),depois=>P('M150 258C160 246 210 238 236 242C236 300 220 350 186 380C156 350 146 300 150 258Z','#7a4e30').Li('M190 254C188 300 186 330 180 356',3));
 carta('fogo-kotetsu-e-izumo-guardas-do-portao',$S{dia},['#c13a24',@SOL],G('translate(-66 110) scale(.8)',$I),G('translate(166 130) scale(.8)',$K)); }

carta('fogo-kurenai-yuhi-jonin',$S{rosa},['#b5301f',@SOL],
 cabeca(tras=>'longo',cab=>'#2a2028',corpo=>corpo('liso').P($OMB,'claro').P('M150 480L188 464Q240 520 292 464L330 480L320 660H160Z','verm').join('',map{my $y=$_;Li("M158 @{[$y]}L322 @{[$y-20]}M158 @{[$y-20]}L322 $y",3,'claro')}(540,590,640)),
 olhos=>olhos('meigo','verm',pupila=>'anel',sombra=>'#b58aa0',gr=>6),boca=>'labios',faixa=>faixa(),fr=>'lado'),folhas(20,'rosa'));

{ my $cao=sub{ my($t,$p,$f,$x)=@_; G($t,P('M-80 60C-96 -20 -60 -80 0 -80C60 -80 96 -20 80 60C60 110 -60 110 -80 60Z',$p),esp1(P('M-60 -60C-100 -70 -116 -20 -100 20C-80 10 -70 -20 -40 -56Z',$f)),P('M-44 36C-44 6 44 6 44 36C44 80 -44 80 -44 36Z',$f,4),P('M-14 20H14L0 38Z',$L,2),Li('M0 38V54M0 54Q-16 68 -28 58M0 54Q16 68 28 58',4),esp1(Ci(-34,-10,9,$L,0).Li('M-52 -32Q-36 -40 -20 -30',5)),$x||'') };
 my $f=G('translate(-240 -300)',placa('folha')); 
 carta('fogo-matilha-ninken',$S{dia},['#e3b03c',@SOL],$cao->('translate(120 250) scale(1.05)','#a8a49a','claro'),$cao->('translate(362 250) scale(1.05)','#5a4a44','#8a6a50'),$cao->('translate(86 440) scale(.95)','#d2a86a','claro'),$cao->('translate(396 440) scale(.95)','claro','#cbb58f'),
 $cao->('translate(240 430) scale(1.35)','#c08a56','#5a3a28',G('translate(0 -4)',P('M-82 -30Q0 -76 82 -30L80 -6Q0 -48 -80 -6Z','azul'),$f)),P('M110 660C120 560 180 540 240 540C300 540 360 560 370 660Z','azul').Li('M150 600Q240 640 330 600',4)); }

carta('fogo-membro-do-cla-uchiha',$S{roxo},['#c13a24',@SOL],leque('translate(78 270) scale(1.4)'),leque('translate(408 330) scale(1.1)'),
 cabeca(tras=>'curto',cab=>'#26242e',corpo=>corpo('gola','preto','azul'),olhos=>olhos('normal',$L,sobr=>'brava'),boca=>'seria',fr=>'lado'));
carta('fogo-policial-uchiha',$S{noite},['#e3b03c',@SOL],
 cabeca(tras=>'medio',cab=>'#1f1e28',corpo=>corpo('colete','preto').leque('translate(92 560) scale(.9)').leque('translate(388 560) scale(.9)'),olhos=>olhos('bravo','verm',pupila=>'sharingan',sobr=>'brava'),boca=>'brava',faixa=>faixa(),fr=>'lado'));

carta('fogo-raido-namiashi-guarda-do-hokage',$S{tarde},['#b5301f',@SOL],P('M60 640L92 150L112 130L118 156L100 640Z','#17151a',4).Li('M100 160L82 620',3,'cinza'),
 cabeca(tras=>'espeto',cab=>'#5a3a2a',corpo=>corpo('colete'),olhos=>olhos('bravo','marrom',sobr=>'brava'),marca0=>P('M156 332C180 344 210 346 240 344C280 348 312 344 326 328C324 356 312 380 300 392C286 376 262 370 240 372C216 372 190 384 180 394C166 376 158 356 156 332Z','#c9825a',0),boca=>'seria',faixa=>faixa(),fr=>'ericada'));

carta('fogo-rock-lee-genin',$S{mata},['#e08a3a',@SOL],
 cabeca(tras=>'tigela',cab=>'#26242c',corpo=>corpo('liso').P($OMB,'#4f7a4a').P('M190 462Q240 510 290 462L304 480Q240 540 176 480Z','#3c5f3a').Li('M240 520V600',4),olhos=>olhos('crianca',$L,sobr=>'alta',gr=>19),boca=>'sorriso',fr=>'tigela',semfios=>1,depois=>Li('M176 150C166 176 162 196 164 220M206 134C200 160 200 190 200 214',5,'#7a86a0')),
 G('translate(372 520)',P('M-54 140L-46 10H46L54 140Z','claro'),P('M-52 -40C-52 -70 52 -70 54 -40V20C40 40 -40 40 -52 20Z','claro'),Li('M-26 -58V-10M0 -62V-10M26 -58V-10M-48 40L48 60M-50 76L50 94M-52 112L52 128',4)));

carta('fogo-sakura-haruno-genin',$S{rosa},['#e3b03c',@SOL],folhas(26,'#e6a3a6'),
 cabeca(tras=>'medio',cab=>'#dc8f98',cab2=>'#c97a86',corpo=>corpo('liso').P($OMB,'verm').P('M196 462L240 520L284 462Q240 490 196 462Z','claro',4).Li('M240 520V660M92 660C96 610 94 580 86 554M388 660C384 610 386 580 394 554',4,'claro'),olhos=>olhos('meigo','#5a9a6a',cs=>'#a8606c',gr=>6),boca=>'sorriso',fr=>'curta',semfios=>1,
 depois=>P('M124 210C130 130 180 92 240 92C300 92 350 130 356 210L332 196C320 150 286 128 240 128C194 128 160 150 148 196Z','azul').G('translate(0 -118)',placa('folha'))));

carta('fogo-tsume-inuzuka-jonin',$S{sangue},['#e08a3a',@SOL],
 cabeca(tras=>'bravio',cab=>'#4a3026',pele=>'#e3b98a',corpo=>corpo('colete','preto'),olhos=>olhos('bravo','ocre2',pupila=>'fenda',sobr=>'brava',gr=>6),boca=>'labios',marca=>$PRESA.P('M214 402L220 414L226 404ZM254 404L260 414L266 402Z','claro',2),faixa=>faixa(),fr=>'ericada'));

{ carta('vento-garimpeiro-de-ouro',$S{areia},['#e3b03c',@SOL],
 cabeca(cab=>'#cbb58f',tras=>'curto',pele=>'#c98f60',pesc=>'#b57a4c',corpo=>corpo('kimono','marrom2','claro'),olhos=>olhos('fechado'),boca=>'riso',marca0=>P('M150 340C160 380 180 420 240 470C300 420 320 380 330 340C310 372 280 378 240 374C200 378 170 372 150 340Z','claro',4),depois=>P('M44 246C110 180 160 130 240 104C320 130 370 180 436 246C330 210 150 210 44 246Z','ocre2').Li('M240 106L130 208M240 106L190 214M240 106L290 214M240 106L350 208',3)),
 P('M90 560C110 640 370 640 390 560Z','cinza').P('M90 560C130 528 350 528 390 560C350 590 130 590 90 560Z','areia').join('',map{Ci($$_[0],$$_[1],$$_[2],'ocre',4)}([180,556,14],[226,566,18],[276,552,13],[318,564,15],[250,546,9]))); }

my $VEU=P('M149 322C190 338 290 338 331 322C334 380 320 440 300 480H180C160 440 146 380 149 322Z','claro').Li('M176 340C180 390 190 430 200 470M304 340C300 390 290 430 280 470',3);
sub turbante { my($c)=@_; P('M130 270C104 170 170 92 244 92C322 92 372 170 350 270C300 232 180 232 130 270Z',$c).Li('M136 220C180 150 280 130 346 180M150 170C210 110 300 110 336 150M134 250C190 200 290 190 350 232',4) }
carta('vento-guarda-do-kazekage',$S{areia},['#c8502c',@SOL],lanca('translate(86 330)'),
 cabeca(pele=>'#d9a878',corpo=>corpo('areia','marrom','areia'),nariz=>'',boca=>'nada',olhos=>olhos('normal','marrom',sobr=>'brava',gr=>11),marca=>$VEU,faixa=>turbante('claro').placa('areia')),dunas('areia','#e0bd7c'));

carta('vento-maki-jonin',$S{areia},['#8d5a7a',@SOL],P('M-10 420C60 330 90 420 130 350C170 280 90 240 40 270C90 290 60 330 -10 330Z','claro').P('M490 380C420 330 400 430 360 380C420 460 440 440 490 480Z','claro'),
 cabeca(tras=>'medio',cab=>'#6a3f2c',pele=>'#d9a878',corpo=>corpo('areia','roxo','areia'),olhos=>olhos('meigo',$L,gr=>7),boca=>'labios',faixa=>turbante('#a8607a').placa('areia')));

carta('vento-marionete-de-treino',$S{areia},['#8fa66a',@SOL],Li('M150 -10L176 140M330 -10L304 140M60 -10L70 520M420 -10L410 520M240 -10V110',3),
 P('M130 660L150 500H330L350 660Z','marrom2').P('M206 440H274V500H206Z','marrom').Ci(240,470,24,'ocre2').esp(Ci(112,540,34,'ocre2'),P('M84 566H140L132 660H92Z','marrom2')),
 P('M146 170C146 110 334 110 334 170V340C334 420 290 446 240 446C190 446 146 420 146 340Z','#c99a62').Li('M170 150V230M200 136V200M300 140V210M318 200V280M162 300V350',2.5).esp(Ci(196,290,30,'claro'),Ci(196,290,11,$L,0),Li('M166 236L222 250',8)),
 Li('M196 350V446M284 350V446',5).P('M204 380H276V404H204Z','#7a1f1a',4).Li('M222 380V404M240 380V404M258 380V404',3).P('M232 318H248L254 350H226Z','ocre2',4),P('M140 176H340V200H140Z','verm',5));

carta('vento-matsuri-aluna-de-gaara',$S{areia},['#d98a8c',@SOL],
 cabeca(tras=>'medio',cab=>'#7a4e30',corpo=>corpo('liso').P($OMB,'#c9b48f').P('M172 474Q240 520 308 474L316 500Q240 556 164 500Z','azul').G('translate(0 254)',placa('areia')),olhos=>olhos('crianca',$L,sobr=>'alta',gr=>6),boca=>'sorriso',fr=>'lado'),
 Li('M60 380C120 420 60 480 110 530C150 570 70 600 90 650',5).kunai('translate(66 300) rotate(-14) scale(.8)'),dunas('areia','#e0bd7c'));

{ my $orbe=sub{ my($x,$y,$e)=@_; G("translate($x $y) scale($e)",P('M-6 -86C40 -60 62 -20 52 20C44 62 -44 62 -52 20C-58 -12 -30 -24 -34 -56C-20 -48 -10 -66 -6 -86Z','#e0702c'),Ci(0,10,28,'#f3d27a',4)) };
 carta('vento-pakura-heroina-do-calor',$S{sangue},['#e3a03c',@SOL],$orbe->(74,280,1),$orbe->(412,250,.8),$orbe->(70,470,.7),
 cabeca(antes=>Ci(240,92,46,'#4a5a3a'),tras=>'curto',cab=>'#4a5a3a',pele=>'#e3b98a',corpo=>corpo('areia','marrom','areia'),olhos=>olhos('meigo','marrom2',gr=>6,sobr=>'brava'),boca=>'labios',mecha=>1,fr=>'lado',depois=>esp(P('M134 344L120 402L156 424L166 352Z','#e0702c',4))),$orbe->(400,480,.9)); }

{ my $ouro=join '',map{ my($x,$y)=(r(20,460),r(480,620)); Ci($x,$y,r(4,10),'ocre',3)}1..26;
 carta('vento-rasa-quarto-kazekage',$S{areia},['#e3b03c',@SOL],P('M-20 560C10 420 30 300 100 240C140 200 100 170 70 190C100 130 170 170 150 240C130 330 90 420 120 560Z','ocre').so(P('M-20 560C10 420 30 300 100 240C140 200 100 170 70 190C100 130 170 170 150 240C130 330 90 420 120 560Z','ocre')),
 cabeca(tras=>'espeto',cab=>'#8a4a2c',cab2=>'#74391f',corpo=>corpo('manto','claro','azul','preto'),olhos=>olhos('fino',$L,sobr=>'brava',gr=>10),boca=>'brava',marca=>esp(Li('M198 346L182 360',3)),fr=>'ericada'),$ouro); }

carta('vento-sentinela-do-deserto',$S{areia},['#c8502c',@SOL],
 P('M-20 200H120V680H-20ZM360 200H500V680H360Z','areia2').Li('M-20 270H120M-20 340H120M-20 410H120M40 200V270M80 270V340M30 340V410M360 270H500M360 340H500M360 410H500M430 200V270M400 270V340M440 340V410',3),lanca('translate(402 330)'),
 P('M88 660C70 420 120 160 240 110C360 160 410 420 392 660Z','marrom2'),
 cabeca(pele=>'#b98254',semorelha=>1,corpo=>corpo('liso').P($OMB,'marrom2'),nariz=>'',boca=>'nada',olhos=>olhos('bravo','ocre2',sobr=>'brava',gr=>12),marca=>P('M149 322C190 338 290 338 331 322C334 390 320 440 300 480H180C160 440 146 390 149 322Z','verm').Li('M170 350Q240 372 310 350M176 390Q240 412 304 390',3),depois=>P('M96 330C100 200 150 130 240 110C330 130 380 200 384 330C360 330 344 310 336 260C300 226 180 226 144 260C136 310 120 330 96 330Z','marrom2').G('translate(0 6)',placa('areia'))),
 P('M60 540C120 500 200 500 240 490C280 500 360 500 420 540C420 620 380 660 340 680H140C100 660 60 620 60 540Z','ocre2').Ci(240,590,34,'claro').Li('M100 556Q170 530 206 530M380 556Q310 530 274 530',4));

carta('vento-shamon-segundo-kazekage',$S{areia},['#5d7350',@SOL],
 cabeca(tras=>'medio',cab=>'#3a302c',pele=>'#d2a070',corpo=>corpo('manto','claro','claro','verde'),olhos=>olhos('fino',$L,sobr=>'brava',gr=>12),boca=>'nada',marca=>P('M240 376C220 368 196 378 184 402C206 394 224 396 240 392C256 396 274 394 296 402C284 378 260 368 240 376Z','#3a302c',4).P('M222 410Q240 402 258 410L250 452L240 462L230 452Z','#3a302c',4),depois=>chapeu('verde')),dunas('areia','#e0bd7c'));

carta('vento-shukaku-biju-de-uma-cauda',$S{noite},[$LUA,240,230,190],
 P('M380 660C480 560 470 380 400 260C380 220 330 230 340 262C350 280 366 270 362 256C420 340 400 460 320 560Z','areia'),
 P('M70 660C60 500 90 400 130 330L84 190L180 230C216 212 264 212 300 230L396 190L350 330C390 400 420 500 410 660Z','areia').esp(P('M106 212L166 240L138 300Z','marrom',4)),
 esp(P('M150 330Q190 290 226 340Q196 368 150 330Z',$L,3),P('M190 316L204 334L190 350L176 334Z','ocre',0)),P('M214 372H266L240 396Z',$L,2),
 P('M126 430Q240 380 354 430Q340 520 240 526Q140 520 126 430Z','#5a1a16').P('M126 430L146 460L164 420L186 448L206 408L226 440L240 404L254 440L274 408L294 448L316 420L334 460L354 430Q240 380 126 430Z','claro',4).P('M148 482L166 466L184 500L206 474L228 512L250 476L272 510L296 474L314 498L334 480Q310 524 240 526Q170 524 148 482Z','claro',4),
 Li('M240 226V300M210 236C214 260 200 280 204 300M270 236C266 260 280 280 276 300M100 480C120 500 100 520 124 540M380 480C360 500 380 520 356 540M130 570C160 560 170 590 200 580M350 570C320 560 310 590 280 580M240 550V620',8,'#3b5f86'),dunas('areia2','areia'));

carta('vento-yashamaru-cuidador',$S{dia},['#e6b98a',@SOL],nuvem(70,300,.8),nuvem(420,360,.7),
 cabeca(tras=>'medio',cab=>'#d9b36a',cab2=>'#c39a50',corpo=>corpo('kimono','claro','areia'),olhos=>olhos('meigo','#7a6a96',cs=>'#8a6a30',gr=>6),boca=>'sorriso',fr=>'lado'),dunas('areia','#e0bd7c'));

carta('ficha-guarda',$S{noite},[$LUA,@SOL],espada('translate(88 440) rotate(-22)'),
 cabeca(tras=>'curto',cab=>'#3a2c2a',corpo=>corpo('anbu','preto','cinza'),nariz=>'',boca=>'nada',depois=>P('M144 230L132 146L184 186H296L348 146L336 230C344 320 310 404 240 440C170 404 136 320 144 230Z','claro').esp(P('M174 296Q200 274 224 306Q198 318 174 296Z',$L,2),P('M146 172L168 196L150 222Z','verm',3),Li('M168 336L206 346M176 360L208 364',7,'verm')).P('M228 346H252L240 362Z',$L,2).Li('M240 362V380M214 392Q240 404 266 392',4).P('M232 200H248L240 260Z','verm',3)));

# ================= TÉCNICAS, RESPOSTAS, ARMADILHA, SUPORTES E CAMPOS =================
sub estrela { my($t,$n,$R,$r2,$c)=@_; my @p; for my $i(0..$n*2-1){ my $a=3.14159265*$i/$n; my $q=$i%2?$r2:$R; push @p,sprintf('%d %d',sin($a)*$q,-cos($a)*$q) } G($t,P('M'.join('L',@p).'Z',$c)) }
sub shuriken { my $t=shift; G($t,P('M0 -100L22 -22L100 0L22 22L0 100L-22 22L-100 0L-22 -22Z','cinza'),Li('M0 -92V-22M92 0H22M0 92V22M-92 0H-22',3,'claro'),Ci(0,0,15,'papel')) }
sub mao { my($t,$c)=@_; G($t,P('M-46 200V90C-70 70 -86 30 -92 4C-94 -10 -78 -14 -70 -2L-48 34V-62C-48 -80 -24 -80 -24 -62V-84C-24 -102 2 -102 2 -84V-76C2 -94 28 -94 28 -74V-54C30 -70 52 -68 52 -50V60C52 80 46 92 44 104V200Z',$c||'pele'),Li('M-24 -62V10M2 -76V8M28 -56V12M-48 34C-40 46 -36 54 -34 64M-10 60C6 70 24 68 38 58',3.5)) }
sub espiral { my($x,$y,$R,$a,$b)=@_; Ci($x,$y,$R*1.32,$b,0).Ci($x,$y,$R,$a).join('',map{ G("translate($x $y) rotate(@{[$_*60]})",Li("M0 0C@{[$R*.2]} -@{[$R*.5]} @{[$R*.62]} -@{[$R*.5]} @{[$R*.9]} -@{[$R*.1]}",5,'claro')) }0..5).Ci($x,$y,$R*.2,'claro',0) }
sub rasengan { my($id,$ceu,$sol,@f)=@_; carta($id,$ceu,$sol,@f,join('',map{ G("translate(240 290) rotate(@{[$_*45+12]})",Li('M150 0Q180 -26 214 -14',6,'claro')) }0..7),espiral(240,290,116,'#4f8fb8','#a9cfdc'),G('translate(240 560)',P('M-70 120V40C-120 10 -150 -40 -146 -70C-142 -88 -124 -84 -118 -68L-84 -22L-92 -96C-92 -114 -70 -116 -66 -98L-46 -30H46L66 -98C70 -116 92 -114 92 -96L84 -22L118 -68C124 -84 142 -88 146 -70C150 -40 120 10 70 40V120Z','pele'),Li('M-46 -30C-30 -6 30 -6 46 -30M-60 30C-20 50 20 50 60 30',3.5),P('M-74 70H74V120H-74Z','azul'))) }

rasengan('fogo-minato-namikaze-quarto-hokage--assinatura',$S{dia},['#f0d27a',240,270,210]);
rasengan('fogo-naruto-uzumaki-jinchuriki-da-kyubi--assinatura',$S{tarde},['#c13a24',240,270,210],esp($CAUDA));

carta('fogo-sasuke-uchiha-genin--assinatura',$S{roxo},['#d9cbe0',240,280,205],map({ my $a=$_; G("translate(240 320) rotate($a)",raio('M0 -40L26 -96L-10 -120L18 -190')) }(-150,-108,-62,-20,24,66,112,152)),Ci(240,330,74,'#a9cfdc',0),
 G('translate(240 400)',P('M-52 260V90C-86 60 -104 10 -96 -14C-88 -28 -74 -20 -70 -6L-52 26L-58 -60C-58 -78 -36 -80 -34 -62L-22 0L-14 -84C-12 -102 12 -100 12 -82V0L30 -72C34 -88 56 -82 52 -64L40 10L66 -34C76 -48 92 -38 86 -22L54 70V260Z','pele'),Li('M-30 40C-10 56 20 56 36 40',4),P('M-60 150H62V260H-60Z','azul'),Li('M-58 178H60M-58 206H60',4)),raio('M190 330L228 306L240 344L290 312'));

carta('fogo-itachi-uchiha-akatsuki--assinatura',$S{sangue},['#b5301f',240,250,200],
 P('M96 250Q240 120 384 250Q240 360 96 250Z','claro',7),Ci(240,246,62,'verm'),map({ G("rotate($_ 240 246)",P('M240 246C262 226 262 200 240 186C250 210 232 222 226 236Z',$L,2)) }(0,120,240)),Li('M90 244Q240 90 390 244',12),
 P('M210 304C216 340 200 360 204 392C216 384 218 366 226 312Z','verm',3),
 map({ my($x,$h)=@$_; P("M@{[$x-60]} 680C@{[$x-76]} 580 @{[$x-20]} 560 @{[$x-24]} @{[$h+60]}C@{[$x+6]} @{[$h+90]} @{[$x]} @{[$h+120]} @{[$x+10]} @{[$h+130]}C@{[$x+30]} @{[$h+90]} @{[$x+16]} @{[$h+40]} @{[$x+4]} ${h}C@{[$x+70]} @{[$h+70]} @{[$x+76]} 600 @{[$x+60]} 680Z",'#17151a',5) }([20,440],[130,400],[250,430],[360,390],[460,440])),Li('M40 640C30 590 60 570 56 530M150 640C140 580 176 560 160 500M380 640C370 580 404 560 390 500M270 650C262 600 290 580 282 540',5,'verm'));

carta('fogo-rock-lee-genin--assinatura',$S{mata},['#d98a8c',@SOL],folhas(20,'verde'),
 (map{ my $a=$_; G("translate(240 380) rotate($a)",P('M0 0C-56 -60 -50 -150 0 -210C50 -150 56 -60 0 0Z','#e3a3a4'),Li('M0 -30V-160',3)) }(-78,78,-52,52)),(map{ my $a=$_; G("translate(240 390) rotate($a)",P('M0 0C-56 -60 -50 -150 0 -220C50 -150 56 -60 0 0Z','#efc4c0'),Li('M0 -30V-170M-16 -40C-22 -90 -18 -130 -8 -160M16 -40C22 -90 18 -130 8 -160',3)) }(-26,26,0)),
 P('M130 400C160 370 320 370 350 400C330 440 150 440 130 400Z','ocre'),Li('M60 470C140 430 340 430 420 480C340 530 160 510 110 550C180 590 320 570 390 600C330 650 160 640 90 620',18).Li('M60 470C140 430 340 430 420 480C340 530 160 510 110 550C180 590 320 570 390 600C330 650 160 640 90 620',11,'claro'));

carta('vento-gaara-kazekage--assinatura',$S{areia},['#c8502c',@SOL],
 P('M-20 660V330C0 250 50 260 60 300C70 230 130 220 146 280C160 200 230 190 244 260C260 190 330 200 344 270C360 220 420 230 430 300C446 260 490 270 500 330V660Z','areia'),Li('M60 300C80 320 76 350 58 352M146 280C170 304 164 340 140 340M244 260C270 284 264 324 236 324M344 270C368 296 360 332 334 330M430 300C452 320 446 350 424 350',5),
 Li('M-10 420C60 390 120 430 190 404S330 430 390 400S470 410 490 416M-10 490C70 460 140 500 210 476S350 500 410 470S480 480 490 484M-10 560C60 530 130 570 200 546S340 570 400 540S470 550 490 554',4),dunas('areia2','areia'),(map{Ci(r(10,470),r(300,520),r(3,7),'areia2',2)}1..24));

carta('vento-rasa-quarto-kazekage--assinatura',$S{areia},['#c13a24',@SOL],
 P('M240 170L420 520H60Z','ocre'),P('M240 170L420 520H300Z','ocre2'),Li('M186 276L272 268M150 346L290 334M116 412L314 402M84 476L330 470M204 240L176 520M276 268L300 520M240 340L236 520',3.5),
 (map{ my($x,$y,$s)=@$_; G("translate($x $y) scale($s)",P('M-24 4L-12 -16L12 -18L26 -2L16 16L-14 18Z','ocre',4),Li('M-8 -8L6 -10',3,'claro')) }([80,260,1],[110,190,.7],[392,280,1.1],[366,200,.7],[60,380,.8],[430,390,.9],[170,560,1.2],[320,570,1.3])),dunas('ocre2','ocre'));

carta('fogo-grande-bola-de-fogo',$S{sangue},undef,map({ G("translate(250 320) rotate($_)",P('M-50 -130C-40 -190 0 -200 -6 -250C40 -220 60 -180 50 -130Z','lar')) }(map{$_*36}0..9)),
 Ci(250,320,160,'#d9542a'),P('M250 200C330 200 370 260 360 330C350 410 270 440 210 410C150 380 150 300 190 280C240 256 290 300 266 340C250 366 214 350 224 326','ocre',5),Li('M130 300C130 240 170 190 220 178M330 440C300 462 260 470 230 466',6,'claro'),chamas('lar','ocre'));

carta('fogo-dragao-de-fogo',$S{noite},['#c13a24',@SOL],
 P('M-20 640C80 660 170 620 150 540C136 480 40 480 50 390C60 300 170 290 200 330L250 380C210 370 150 370 140 410C136 450 240 460 250 540C260 620 160 700 60 690Z','lar'),Li('M60 380C100 400 110 410 118 430M70 450C100 446 130 440 142 424M140 520C170 506 200 500 226 504M152 566C190 556 220 560 246 570M120 622C150 630 170 650 176 670',4),
 P('M180 330C150 300 160 250 190 230L140 200L206 204L190 140L250 196C320 180 380 220 430 270L440 300L400 306L424 330L380 330L390 356L340 344C310 350 290 348 276 340L290 376L350 384L392 372L380 410C340 440 270 440 240 400C220 380 200 356 180 330Z','#d9542a'),Ci(302,252,15,'ocre',5),Ci(306,252,5,$L,0),Li('M280 226L334 240',8),Ci(408,280,5,$L,0),P('M296 344L306 366L318 346ZM340 344L348 362L358 348Z','claro',3),Li('M420 300C460 320 450 360 474 380M400 320C420 350 400 380 420 400',5,'ocre'),P('M206 240C170 260 140 250 110 270C140 280 130 300 100 310C140 320 170 310 190 300Z','ocre'),chamas('lar','ocre'));

carta('fogo-convocar-a-guarda',$S{dia},['#d98a55',@SOL],
 (map{ my($x,$y,$e)=@$_; G("translate($x $y) scale($e)",P('M-120 300C-110 180 -60 150 0 150C60 150 110 180 120 300Z','preto'),P('M-70 -30L-78 -90L-36 -56H36L78 -90L70 -30C74 50 40 120 0 150C-40 120 -74 50 -70 -30Z','claro'),esp1(P('M-46 6Q-26 -8 -10 14Q-28 24 -46 6Z',$L,2).Li('M-50 40L-20 48',6,'verm')),Li('M0 60V80M-16 88Q0 98 16 88',4),P('M-7 -56H7L0 -14Z','verm',3)) }([110,290,.8],[370,290,.8],[240,330,1.05])),nuvem(60,560,1.3),nuvem(410,570,1.3),nuvem(240,610,1.7));

carta('neutra-pergaminho-secreto',$S{mata},['#e3b03c',@SOL],
 P('M120 190H360V500H120Z','claro'),P('M150 214H330V476H150Z','papel',3),Li('M240 250C196 250 180 290 196 324C214 360 276 350 278 312C280 284 244 276 232 298C226 312 238 322 248 316',8,'verm'),Li('M176 390H304M176 414H304M176 438H270',5),
 P('M84 160H396V206H84Z','verde'),P('M84 484H396V530H84Z','verde'),(map{ my $y=$_; P("M56 @{[$y-12]}H88V@{[$y+58]}H56ZM392 @{[$y-12]}H424V@{[$y+58]}H392Z",'ocre2') }(160,484)),P('M330 530V610L350 590L370 612V530Z','verm',4));

carta('neutra-shuriken',$S{cinza},['#c13a24',@SOL],Li('M20 560C110 480 160 420 190 360M80 620C190 560 250 480 270 420M200 640C300 590 340 540 356 500',4),shuriken('translate(256 280) rotate(18) scale(1.45)'),shuriken('translate(110 440) rotate(40) scale(.75)'),shuriken('translate(376 470) rotate(-10) scale(.85)'));

carta('vento-braco-do-shukaku',$S{areia},['#c8502c',@SOL],
 P('M-20 660C40 560 60 470 150 430C130 380 150 330 190 310L170 200C176 170 210 176 214 204L232 290L250 160C260 132 292 142 290 172L284 290L334 180C350 156 380 172 370 200L326 316L398 260C422 246 442 270 424 290L340 380C330 440 290 490 230 500C160 540 140 600 150 680Z','areia'),
 P('M170 204L164 160L206 190ZM250 164L266 120L290 160ZM336 182L372 146L372 192ZM400 260L444 240L428 284Z','claro',4),Li('M196 330C220 340 240 340 256 330M288 320C300 332 310 340 324 344M80 540C110 560 140 550 160 530M40 610C80 620 100 616 130 600M180 420C210 440 250 440 280 410',7,'#3b5f86'),(map{Ci(r(150,460),r(400,600),r(3,8),'areia2',2)}1..22),dunas('areia2','areia'));

# respostas
{ my $s='#1b1824'; my $mao=G('translate(250 440) scale(1.7 -.78) translate(0 -110)',P('M-46 200V90C-70 70 -86 30 -92 4C-94 -10 -78 -14 -70 -2L-48 34V-62C-48 -80 -24 -80 -24 -62V-84C-24 -102 2 -102 2 -84V-76C2 -94 28 -94 28 -74V-54C30 -70 52 -68 52 -50V60C52 80 46 92 44 104V200Z',$s,2));
 carta('fogo-jutsu-da-sombra',$S{roxo},['#e6d9a8',240,240,170],P('M-20 392H500V680H-20Z','#cbbf9c',4),Li('M20 440H90M390 430H460M30 560H70M420 540H470',3),$mao,
 P('M222 118C214 92 200 82 188 78C212 78 230 84 240 98C250 84 268 78 292 78C280 82 266 92 258 118C274 126 280 146 276 168C274 188 262 202 254 206V216C284 222 304 240 310 268L286 306L274 296V330L296 404H258L240 344L222 404H184L206 330V296L194 306L170 268C176 240 196 222 226 216V206C218 202 206 188 204 168C200 146 206 126 222 118Z',$s,3),
 P('M196 292L226 262H254L284 292L262 300L240 284L218 300Z','pele',3),Li('M216 164H232M248 164H264',5,'claro'),Li('M206 142Q240 130 274 142',7,'cinza')); }

carta('neutra-golpe-surpresa',$S{noite},undef,P('M-20 -20H500V150C360 190 180 150 -20 210ZM-20 420C160 380 330 430 500 380V680H-20Z','#17151a',0),
 P('M100 290Q160 240 214 300Q156 326 100 290Z','claro'),P('M380 290Q320 240 266 300Q324 326 380 290Z','claro'),Ci(166,290,16,'verm',4),Ci(314,290,16,'verm',4),Li('M90 262L220 288M390 262L260 288',12),
 Li('M40 470C120 500 220 500 320 440M90 540C180 560 280 540 370 470',6,'verm'),kunai('translate(270 470) rotate(58) scale(1.75)','prata'),estrela('translate(424 380)',6,52,15,'ocre'));

carta('vento-casulo-de-areia',$S{areia},['#c8502c',@SOL],
 P('M-20 480C60 420 80 300 60 220C110 250 130 330 110 400ZM500 480C420 420 400 300 420 220C370 250 350 330 370 400Z','areia'),
 Ci(240,350,160,'areia'),Li('M96 300C150 260 250 270 300 300S380 330 396 320M84 350C150 310 240 330 290 350S370 384 398 370M92 400C160 370 230 384 280 404S350 440 376 430M118 450C170 424 230 440 270 458S320 480 334 478M130 244C180 226 250 226 300 246S350 266 366 260',5),
 P('M196 330C214 300 268 300 284 330C300 370 280 410 240 416C200 410 180 370 196 330Z',$L,4),Li('M206 356L230 364M274 356L250 364',6,'#7fd0bc'),(map{Ci(r(20,460),r(180,560),r(3,7),'areia2',2)}1..22),dunas('areia2','areia'));

carta('vento-lamina-de-vento',$S{dia},['#8fb6a4',@SOL],
 (map{ my($t,$c)=@$_; G($t,P('M-160 60C-90 -90 90 -120 190 -20C90 -60 -40 -30 -160 60Z',$c),Li('M-110 16C-50 -50 60 -76 140 -40',4)) }(['translate(210 240) rotate(-14)','claro'],['translate(280 370) rotate(10) scale(1.1)','#c5dcd0'],['translate(200 500) rotate(-8) scale(1.05)','claro'])),
 Li('M30 180C80 150 130 160 120 190C112 210 90 200 96 186M350 560C410 530 460 550 446 584C436 604 410 594 418 576M20 420C60 400 90 410 84 432',6),folhas(16,'verde'));

# armadilha
carta('neutra-fio-com-kunais',$S{mata},['#c13a24',@SOL],bambu('#7f9860'),Li('M-10 200L490 330M-10 360L490 190M-10 500L490 420',5),Li('M-10 200L490 330M-10 360L490 190M-10 500L490 420',2,'claro'),
 kunai('translate(150 330) rotate(180) scale(1.05)'),kunai('translate(262 370) rotate(172) scale(1.2)'),kunai('translate(370 340) rotate(188) scale(1)'),kunai('translate(200 530) rotate(176) scale(.85)'),kunai('translate(320 520) rotate(184) scale(.85)'),folhas(10,'verde'));

# suportes
carta('fogo-kunai-do-quarto-hokage',$S{dia},['#f0d27a',@SOL],raio('M60 150L104 240L64 280L120 390').raio('M428 260L386 340L426 380L372 480'),
 G('translate(240 370) rotate(14) scale(1.35)',P('M0 -190L30 -70L14 -30H-14L-30 -70Z','prata'),Li('M0 -176V-40',4),P('M-14 -34C-50 -36 -72 -66 -70 -116C-50 -88 -32 -72 -14 -66ZM14 -34C50 -36 72 -66 70 -116C50 -88 32 -72 14 -66Z','prata'),P('M-14 -34H14V96H-14Z','claro'),Li('M-4 -20L6 -12L-4 -2L6 6M-6 24H6M0 14V40M-6 54L6 62M6 52L-6 70',3.5),P('M-18 90H18V104H-18Z','verm',4),Ci(0,126,20,'none',8)));

carta('neutra-barreira-de-quatro-pilares',$S{roxo},['#d9cbe0',@SOL],
 P('M70 560L170 470H410L330 610H70Z','#8a7a9a',4),P('M120 230L190 190H400L340 250V560H120Z','#9a7fb8',4,'opacity=".7"'),Li('M120 250L340 540M120 340L270 550M160 220L340 450M220 210L390 420M340 250L120 540M390 230L150 550M340 420L210 556',3,'claro'),
 (map{ my($x,$y,$e)=@$_; G("translate($x $y) scale($e)",P('M-22 0H22V290H-22Z','verm'),P('M-32 -20H32V8H-32ZM-32 282H32V312H-32Z','ocre2'),P('M-16 60H16V150H-16Z','claro',4),Li('M0 74V136M-8 90H8M-8 112H8',4)) }([180,190,.85],[400,190,.85],[100,240,1.1],[340,240,1.1])));

# campos
carta('fogo-vila-da-folha',$S{dia},['#d98a55',240,190,130],
 P('M-20 400L40 230L110 190L370 190L440 230L500 400V680H-20Z','#c9a878'),(map{ my $x=$_; G("translate($x 270)",P('M-36 -40C-34 -66 34 -66 36 -40V10C30 44 14 56 0 58C-14 56 -30 44 -36 10Z','#dcc096',4),Li('M-22 -4H-6M6 -4H22M0 0V20M-12 34H12M-30 -44L-14 -30L0 -46L14 -30L30 -44',4)) }(92,190,290,388)),
 (map{ my($x,$y)=@$_; Ci($x,$y,44,'verde') }([10,430],[80,410],[400,410],[474,430],[160,420],[320,420])),
 (map{ my($x,$y,$c,$e)=@$_; G("translate($x $y) scale($e)",P('M-60 0H60V80H-60Z','claro'),P('M-80 6L-50 -44H50L80 6Z',$c),P('M-14 30H14V80H-14Z','marrom',4),Li('M-50 22H-26V44H-50ZM26 22H50V44H26Z',3)) }([90,480,'verm',.9],[390,480,'mar',.9],[240,470,'ocre2',1])),
 P('M60 540H110V680H60ZM370 540H420V680H370Z','verde2'),P('M40 520H440V562H40Z','verm'),P('M20 500H460L440 526H40Z','verde2'),Ci(240,541,24,'claro',4),Li('M244 540C239 535 248 530 252 537C255 546 234 549 232 537L226 552',3));

carta('vento-vila-da-areia',$S{areia},['#c8502c',240,220,150],
 P('M-20 420L60 250L120 330L170 290L230 380H-20ZM500 420L430 240L370 330L320 300L250 380H500Z','areia2'),
 (map{ my($x,$y,$e)=@$_; G("translate($x $y) scale($e)",P('M-70 130V0C-70 -90 70 -90 70 0V130Z','#e0bd7c'),Li('M-70 20H70M-52 -36C-20 -20 20 -20 52 -36',3.5),(map{Ci($_,48,11,$L,0)}(-40,0,40)),P('M-16 130V96C-16 78 16 78 16 96V130Z','marrom',4),Li('M0 -68V-96',5)) }([100,420,.9],[380,420,.9],[240,400,1.25],[40,520,.8],[440,520,.8],[160,530,.85],[320,530,.85])),dunas('areia2','areia'));

# ---------- cartas do Naruto Jinchūriki (24/12/2026)
{ my @n=(tras=>'espeto',cab=>'ocre',cab2=>'ocre2',marca=>$BIG,faixa=>faixa(),fr=>'pontas');
 my $braco=P('M150 470C90 470 20 452 -70 418L-96 478C-30 530 60 566 140 574Z','lar').P('M-70 418C-84 408 -98 410 -106 420L-130 484C-122 494 -108 494 -96 478Z','claro',4).P('M-108 424C-134 400 -160 396 -168 410L-146 428L-184 420C-194 428 -190 438 -178 442L-150 448L-184 458C-188 470 -176 476 -164 474L-138 468L-150 486C-142 496 -126 492 -126 480Z','pele',4);
 carta('fogo-clone-na-frente',$S{tarde},['#c13a24',240,230,206],
  G('translate(116 18) scale(.52)',cabeca(@n,olhos=>olhos('bravo','verm',pupila=>'fenda',sobr=>'brava'),boca=>'seria',corpo=>corpo('manto','lar','claro'))),
  nuvem(60,360,.9),nuvem(424,360,.9),
  G('translate(76 196) scale(.68)',esp($braco),cabeca(@n,olhos=>olhos('normal','#2f6fa8',cs=>'#7a5210',sobr=>'brava'),boca=>'brava',corpo=>corpo('manto','lar','claro'))),
  nuvem(70,612,1.1),nuvem(410,612,1.1));
 carta('fogo-clone-explosivo',$S{sangue},undef,
  estrela('translate(240 320) rotate(8)',14,330,190,'#d9542a'),estrela('translate(240 320) rotate(20)',12,262,160,'lar'),estrela('translate(240 320)',11,214,140,'ocre'),
  G('translate(72 118) scale(.7)',cabeca(@n,olhos=>olhos('normal','#2f6fa8',cs=>'#7a5210',sobr=>'brava'),boca=>'riso',corpo=>'')),
  P('M116 214L58 172L74 222L30 236L92 262ZM366 200L430 152L416 212L462 222L396 254Z','ocre2',4),
  P('M122 430L84 470L112 474L96 520L150 484ZM360 424L402 462L372 470L394 512L338 486Z','lar',4),
  Li('M150 150L176 210L160 238L186 280M344 160L316 214L336 244L312 276',5,'claro'),
  nuvem(240,512,1.05),nuvem(90,560,1.25),nuvem(400,560,1.25),nuvem(240,604,1.5),nuvem(70,120,.7),nuvem(330,96,.6)); }

{ my $b=sub{ my($t,$c)=@_; G($t,P('M-214 120C-170 -50 20 -170 220 -130C100 -100 -70 -40 -214 120Z',$c),Li('M-160 44C-90 -50 20 -110 140 -122M-120 34C-70 -20 -10 -58 60 -84',4)) };
 carta('fogo-lamina-voadora',$S{dia},['#8fb6a4',@SOL],folhas(18,'verde'),
  P('M60 660V430L104 392V660Z','#8fa66a',4).Li('M56 520H108',5).P('M60 392V-20H104V354Z','#8fa66a',4).Li('M56 120H108M56 250H108',5),
  P('M380 660V276L424 238V660Z','#8fa66a',4).Li('M376 400H428M376 540H428',5).P('M392 226V90L436 60V188Z','#8fa66a',4),
  G('translate(236 330) scale(1.12)',$b->('','claro')),G('translate(300 452) scale(.6) rotate(-6)',$b->('','#c5dcd0')),
  Li('M20 470C70 440 130 430 190 440M300 170C360 140 420 140 470 160M40 330C80 300 110 296 150 300',6,'claro')); }

{ my $e=sub{ my($x,$y,$R)=@_; join('',map{ my $k=$_; Li("M@{[$x+$R*(.75+$k)]} @{[$y-$R*(1.15-$k)]}Q@{[$x+$R*(1.3+$k)]} @{[$y-$R*(1.75-$k)]} @{[$x+$R*(2+$k*.6)]} @{[$y-$R*(2.2-$k*.6)]}",6,'claro') }(-.1,.25,.6)).espiral($x,$y,$R,'#8fb6a4','#dfe9df') };
 carta('fogo-esferas-de-vacuo',$S{mata},['#e3b03c',@SOL],$e->(316,232,56),$e->(122,300,70),$e->(272,440,98),dunas('#5d7350','#3f5a48'),
  Li('M30 130C70 104 120 110 116 136C110 154 90 148 96 134M392 330C430 312 462 322 456 344C448 360 428 352 434 340',6),folhas(14,'verde')); }

carta('fogo-ondas-de-vacuo-em-serie',$S{noite},[$LUA,@SOL],
 (map{ my($y,$s,$c)=@$_; G("translate(240 $y) scale($s)",P('M-230 70C-160 -70 160 -70 230 70C130 -6 -130 -6 -230 70Z',$c),Li('M-160 14C-90 -34 90 -34 160 14',4),Li('M-250 96C-240 76 -236 72 -224 64M250 96C240 76 236 72 224 64',5,'claro')) }([170,.52,'#7fa79b'],[262,.68,'#a5c4b8'],[366,.86,'#c5dcd0'],[486,1.04,'claro'])),
 ondas('mar','papel',650),Li('M40 130C80 104 130 112 122 138C114 156 94 146 102 132M356 560C400 540 440 550 432 574',6,'claro'));

# ================= DECKS DE ROCK LEE, NARUTO SÁBIO, RASA E ITACHI (24/12/2026) =================
sub mange { join('',map{ qq{<path transform="rotate(@{[$_*90]})" d="M0 -6C4 -30 26 -48 50 -40C36 -34 26 -18 22 0C14 8 4 6 0 -6Z" fill="$L"/>} }0..3).Ci(0,0,12,$L,0) }

carta('fogo-maito-gai-jonin',$S{tarde},['#e3b03c',@SOL],folhas(16,'verde'),
 cabeca(tras=>'tigela',cab=>'#1f1e26',pele=>'#e3b98a',corpo=>corpo('colete','#4f7a4a').P('M186 470Q240 506 294 470L300 494Q240 532 180 494Z','verm',4),olhos=>olhos('normal',$L,sobr=>'alta',gr=>23),boca=>'riso',marca=>esp(Li('M190 372Q180 388 184 404',4)),fr=>'tigela',semfios=>1,depois=>Li('M176 150C166 176 162 196 164 220M206 134C200 160 200 190 200 214',5,'#7a86a0')),
 G('translate(384 540) scale(1.12)',P('M-34 130V70H40V130Z','#4f7a4a'),P('M-52 -14C-54 -34 -34 -40 -26 -52C-16 -72 -20 -112 -4 -122C18 -130 26 -104 18 -76L10 -44H50C62 -40 62 -22 52 -18C64 -10 62 8 50 10C60 18 56 36 44 36C50 46 44 60 32 60H-16C-40 58 -52 40 -52 -14Z','#e3b98a'),Li('M52 -18H16M50 10H16M44 36H18M-4 -112Q8 -114 10 -100',4)));

carta('fogo-furacao-da-folha',$S{mata},['#e3b03c',@SOL],folhas(30,"verde"),
 Li('M20 250C120 150 380 150 450 230C500 300 360 350 220 340M460 470C360 570 120 570 40 480C-10 410 90 360 200 372',26).Li('M20 250C120 150 380 150 450 230C500 300 360 350 220 340M460 470C360 570 120 570 40 480C-10 410 90 360 200 372',16,'claro'),
 '<g transform="translate(-34 56)">',G('translate(24 296) scale(.5)',cabeca(tras=>'tigela',cab=>'#26242c',corpo=>'',olhos=>olhos('crianca',$L,sobr=>'brava',gr=>19),boca=>'brava',fr=>'tigela',semfios=>1)),
 P('M96 500C120 484 170 480 196 500L262 560L214 680H70C60 610 66 540 96 500Z','#4f7a4a').P('M104 498Q146 524 192 498L200 516Q148 548 98 516Z','#3c5f3a',4),
 P('M178 548L300 372L352 410L262 600C236 632 186 600 178 548Z','#4f7a4a'),P('M290 366L352 254L416 290L364 422C340 424 306 396 290 366Z','lar'),Li('M306 336L380 376M322 306L394 344M338 280L406 314',4),
 P('M350 256L360 214C366 180 390 150 420 142C444 138 450 160 436 176L418 204L416 290Z','pele'),P('M352 250L362 210L426 226L416 290Z','#27405a',4).Li('M372 178L426 204',9),
 P('M108 540C80 560 50 560 34 590C24 612 50 622 66 606C90 592 120 590 138 570Z','#4f7a4a').Ci(40,604,20,'claro',4),'</g>',
 (map{ G("translate($$_[0] $$_[1]) rotate($$_[2]) scale(1.7)",P('M0 -16C12 -8 12 8 0 16C-12 8 -12 -8 0 -16Z','verde',3),Li('M0 -12V20',2)) }([190,250,40],[270,210,80],[330,500,60],[430,420,20],[250,300,110],[40,232,-30])));

carta('fogo-naruto-uzumaki-modo-sabio',$S{tarde},['#e3b03c',@SOL],nuvem(64,300,.8),nuvem(424,240,.8),
 cabeca(tras=>'espeto',cab=>'ocre',cab2=>'ocre2',corpo=>corpo('manto','verm','#d06a2a','lar').esp(P('M24 660C26 620 36 590 50 566L68 612L94 552L112 612L138 574L150 660Z',$L,4)),olhos=>olhos('normal','ocre',pupila=>'barra',sombra=>'#d9622a',sobr=>'brava',cs=>'#7a5210'),marca=>$BIG,boca=>'seria',faixa=>faixa(),fr=>'pontas'));

carta('fogo-naruto-uzumaki-modo-sabio--assinatura',$S{noite},['#8fc0d0',240,270,216],Li('M20 150C60 110 90 120 110 140M380 90C420 80 450 110 462 150M20 420C40 460 70 480 110 478M376 470C420 470 450 440 462 400',7,'claro'),
 G('translate(240 270) rotate(20)',map({ G("rotate(@{[$_*90]})",P('M-34 -70C-60 -130 -30 -200 44 -226C24 -186 40 -140 70 -100C60 -76 20 -56 -34 -70Z','claro'),Li('M-10 -84C-26 -130 -8 -170 20 -196M14 -84C4 -120 10 -146 22 -164',4,'#7fa9bb')) }0..3)),
 Li('M40 270a200 62 0 1 0 400 0a200 62 0 1 0 -400 0',9).Li('M40 270a200 62 0 1 0 400 0a200 62 0 1 0 -400 0',5,'claro'),espiral(240,270,82,'#4f8fb8','#a9cfdc'),
 G('translate(240 570)',P('M-70 120V40C-120 10 -150 -40 -146 -70C-142 -88 -124 -84 -118 -68L-84 -22L-92 -96C-92 -114 -70 -116 -66 -98L-46 -30H46L66 -98C70 -116 92 -114 92 -96L84 -22L118 -68C124 -84 142 -88 146 -70C150 -40 120 10 70 40V120Z','pele'),Li('M-46 -30C-30 -6 30 -6 46 -30',3.5),P('M-78 56H78V120H-78Z','verm')));

{ my $sapo=sub{ my($t,$c,$b,$m,$x)=@_; G($t,P('M-150 260C-150 120 -90 60 0 60C90 60 150 120 150 260Z',$m).P('M-50 260C-60 160 -40 90 0 84C40 90 60 160 50 260Z','claro',4).Li('M0 96V260',3),
  P('M-180 0C-190 -60 -150 -100 -116 -108C-106 -156 -50 -164 -26 -122H26C50 -164 106 -156 116 -108C150 -100 190 -60 180 0C170 80 90 116 0 116C-90 116 -170 80 -180 0Z',$c),P('M-150 26C-90 84 90 84 150 26C140 86 80 108 0 108C-80 108 -140 86 -150 26Z',$b,4),
  esp1(Ci(-68,-92,34,'claro',4).P('M-94 -98H-42V-86H-94Z',$L,0)),Li('M-166 10C-90 70 90 70 166 10',6),esp1(Ci(-14,-20,4,$L,0)),$x) };
 carta('fogo-fukasaku-e-shima-sabios-de-myoboku',$S{mata},['#e3b03c',@SOL],bambu('#8fa66a'),
 $sapo->('translate(338 380) scale(.8)','#8a78a8','claro','#7a4a5c',P('M-70 -132C-90 -200 -40 -220 0 -200C40 -220 90 -200 70 -132C40 -150 -40 -150 -70 -132Z','#dcd3e4').Li('M-44 -146C-50 -176 -30 -196 0 -186M44 -146C50 -176 30 -196 4 -186',4).esp1(Li('M-100 -128Q-70 -142 -44 -126',7)).P('M-20 66Q0 56 20 66Q0 80 -20 66Z','verm',3)),
 $sapo->('translate(150 420) scale(.86)','#7f9a58','claro','#4a5a6a',esp1(P('M-124 -118C-100 -156 -56 -150 -34 -120C-60 -128 -90 -122 -112 -92Z','claro',4)).P('M-26 74C-20 84 20 84 26 74C30 110 14 142 0 158C-14 142 -30 110 -26 74Z','claro',4))); }

{ my @n=(tras=>'espeto',cab=>'#efc04a',cab2=>'ocre2',marca=>$BIG,faixa=>faixa(),fr=>'pontas'); my $cl=sub{ my($t,$b,$o)=@_; G($t,cabeca(@n,olhos=>olhos($o||'crianca','#2f6fa8',cs=>'#7a5210'),corpo=>corpo('manto','lar','claro'),boca=>$b)) };
 carta('fogo-treino-de-clones',$S{dia},['#d98a55',240,190,150],nuvem(60,140,.9),nuvem(420,120,.8),
 (map{ $cl->("translate($$_[0] $$_[1]) scale($$_[2])",$$_[3],$$_[4]) }([4,110,.42,'riso'],[140,96,.42,'brava','bravo'],[276,110,.42,'sorriso'],[-34,232,.56,'brava','bravo'],[246,232,.56,'riso'],[78,250,.68,'riso'])),nuvem(40,600,1.2),nuvem(240,624,1.4),nuvem(440,600,1.2)); }

carta('fogo-kakashi-hatake-ninja-que-copia',$S{roxo},['#d9cbe0',@SOL],raio('M58 150L98 230L62 270L114 370').raio('M424 220L388 300L426 340L380 430'),
 cabeca(tras=>'minato',cab=>'#cdd2d0',cab2=>'#a9b0b2',corpo=>corpo('colete'),nariz=>'',boca=>'nada',olhos=>olhos('fino',$L,sobr=>'nada').P('M246 326Q284 292 324 320Q288 350 246 326Z','claro',0).Ci(286,322,17,'verm',3).Ci(286,322,5,$L,0).join('',map{ G("rotate($_ 286 322)",Ci(286,311,3.6,$L,0)) }(0,120,240)).Li('M242 328Q284 288 328 316',8).Li('M296 268L280 372',6,'#8a3a2a'),
 marca=>P('M149 330C170 350 210 354 240 344C270 354 310 350 331 330C326 368 312 388 284 408C266 426 250 436 240 436C230 436 214 426 196 408C166 386 154 368 149 330Z','#2f4058').Li('M240 346V430M176 366Q200 380 222 378M304 366Q280 380 258 378',3),faixa=>G('translate(0 -14)',faixa()),fr=>'ericada',semfios=>1));

{ my $rz=sub{ my $d=shift; Li($d,15).Li($d,9,'#8fd0ea').Li($d,3,'claro') };
 carta('fogo-kakashi-hatake-ninja-que-copia--assinatura',$S{noite},['#5f9fc0',240,250,205],map({ G("translate(240 250) rotate($_)",$rz->('M0 -46L24 -100L-14 -124L14 -206')) }(-140,-100,-58,-16,28,70,112,152)),Ci(240,250,84,'#a9d8ea',0),Ci(240,250,54,'claro',0),
 G('translate(250 400) rotate(-24) scale(1.06)',P('M-52 270V80C-60 40 -58 0 -50 -30L-44 -128C-42 -148 -20 -148 -20 -128L-16 -44L-12 -152C-10 -172 14 -170 14 -150L16 -44L26 -136C30 -154 52 -150 50 -130L46 -20C50 -34 60 -52 72 -50C86 -46 80 -26 74 -8L54 70V270Z','pele'),P('M-58 270V60C-60 30 -58 4 -54 -14H50C56 10 58 34 56 70V270Z','#27405a'),P('M-40 6H38V64H-40Z','cinza',4),Li('M-28 18H26M-28 34H26M-28 50H26',3),P('M-62 130H62V156H-62Z','claro',4)),
 $rz->('M120 330L170 300L188 344L236 306').$rz->('M330 210L372 250L352 280L410 330')); }

{ my $selo=G('translate(240 566)',esp1(P('M-150 110C-150 40 -120 6 -84 -4L-66 -52C-60 -68 -40 -64 -42 -46L-46 -18L-6 -30V6L-40 22L-4 26V60C-40 70 -70 80 -84 110Z','pele').P('M-170 120C-168 76 -152 50 -128 40L-82 84L-86 120Z','#6d5a96').Li('M-40 22L-62 14M-6 42L-44 46',3.5)));
 carta('fogo-ino-yamanaka-aluna',$S{rosa},['#d9cbe0',@SOL],folhas(18,'#b9a3cf'),
 cabeca(antes=>P('M250 120C300 40 400 60 416 170C436 280 390 380 420 500C370 470 344 400 352 300C356 220 330 170 280 160Z','#ecc968').Li('M330 110C384 160 376 280 382 400M300 130C356 170 360 240 360 300',4).P('M262 92L306 116L286 160L246 134Z','roxo',4),tras=>'curto',cab=>'#ecc968',cab2=>'#d9b04a',corpo=>corpo('gola','roxo','#8a74b4'),olhos=>olhos('meigo','#6fa8c4',cs=>'#8a6a30',gr=>6),boca=>'sorriso',fr=>'olho',semfios=>1,depois=>Li('M250 130C230 190 214 260 186 340M270 134C262 200 246 260 214 320',4)),$selo); }

carta('fogo-shisui-uchiha-kotoamatsukami',$S{sangue},['#b5301f',240,220,196],G('translate(240 220) scale(3.5)',mange()),corvo(60,450,.7),corvo(424,470,.7),
 cabeca(tras=>'curto',cab=>'#211f28',cab2=>'#2c2a36',corpo=>corpo('colete','preto'),olhos=>olhos('normal','verm',pupila=>'mangekyo',sobr=>'brava'),marca=>esp(Li('M204 348L186 366',3.5)),boca=>'seria',faixa=>faixa(),fr=>'ericada',semfios=>1));

{ my $fl=join '',map{ my $a=$_*0.5; my $q=118+$_*4.9; my($x,$y)=(int(240+cos($a)*$q),int(310+sin($a)*$q*1.12)); my $e=1.0+$_*.035; my $g=int($a*57.3+18); G("translate($x $y) rotate($g) scale($e)",P('M0 -22C16 -10 16 10 0 22C-16 10 -16 -10 0 -22Z',$_%3?'#17151a':'#3b2b45',3),Li('M0 -16V28',2.4,'#7a6796')) }0..45;
 carta('fogo-visao-do-inferno',$S{roxo},['#8a3040',240,310,190],Li('M240 190C330 180 390 260 372 350C350 450 220 480 140 420C50 350 60 200 170 130C290 60 440 130 466 270',12,'#2b2044'),Li('M240 190C330 180 390 260 372 350C350 450 220 480 140 420C50 350 60 200 170 130C290 60 440 130 466 270',4,'#d9cbc4'),$fl,
 P('M126 312Q240 204 354 312Q240 412 126 312Z','claro',7),Ci(240,308,48,'verm'),Ci(240,308,14,$L,0),map({ G("rotate($_ 240 308)",Ci(240,278,8,$L,0),Li('M246 274Q256 280 254 292',5)) }(0,120,240)),Li('M118 308Q240 176 362 308',11)); }

{ my $arv=sub{ my($t)=@_; G($t,P('M-40 420C-30 300 -50 200 -20 100C-60 90 -90 60 -96 20C-70 50 -40 60 -14 60C-20 20 -10 -30 6 -60C10 -20 14 20 22 50C44 50 70 30 84 -4C86 40 60 80 28 94C40 200 30 300 50 420Z','marrom2'),Li('M-10 400C0 300 -14 220 4 120M16 380C22 300 10 240 14 180',4),Ci(-96,0,46,'verde'),Ci(84,-20,50,'verde'),Ci(4,-80,56,'verde2'),Ci(-46,-46,42,'verde'),Ci(52,-70,36,'verde2',4)) };
 carta('fogo-hashirama-senju-primeiro-hokage',$S{mata},['#e3b03c',@SOL],$arv->('translate(64 240) scale(.95)'),$arv->('translate(420 230) scale(-.95 .95)'),
 cabeca(tras=>'longo',cab=>'#3a2822',cab2=>'#46302a',pele=>'#e3b98a',corpo=>corpo('liso').P($OMB,'preto').esp(P('M24 660C30 560 80 506 150 484L168 560L150 660Z','verm').Li('M44 566L160 540M32 606L156 590M28 644L152 634',5,'claro')).P('M150 500L190 470Q240 520 290 470L330 500L322 660H158Z','verm').Li('M156 550H324M158 592H322M160 634H320M204 504V660M276 504V660',4,'claro'),
 olhos=>olhos('normal','marrom',sobr=>'brava',gr=>10),boca=>'sorriso',faixa=>faixa(),part=>1)); }

{ my $cd=join '',map{ my $e=1.06-.088*abs($_); G("translate(240 500) rotate(@{[$_*17]}) scale(@{[$e*.8]} $e)",P('M-20 0C-60 -120 -62 -260 0 -430C62 -260 60 -120 20 0Z','#d9642a').P('M-40 -290C-34 -350 -18 -390 0 -430C18 -390 34 -350 40 -290L20 -312L0 -284L-20 -312Z','claro',4).Li('M0 -40V-240',3)) }(-4,4,-3,3,-2,2,-1,1,0);
 carta('fogo-kurama-biju-de-nove-caudas',$S{sangue},undef,$cd,
 P('M40 660C40 560 90 500 160 480H320C390 500 440 560 440 660Z','#d9642a'),
 G('translate(48 128) scale(.8)',P('M112 330L78 150C120 170 160 214 178 254C216 238 264 238 302 254C320 214 360 170 402 150L368 330C396 370 392 410 360 440L300 500Q240 548 180 500L120 440C88 410 84 370 112 330Z','#e07a34'),esp(P('M124 300L98 184C130 206 150 234 160 262Z',$L,4)),
 P('M172 420C200 388 220 380 240 380C260 380 280 388 308 420L294 486Q240 534 186 486Z','#eda766',4),
 esp(P('M116 336C150 300 200 316 228 366C190 380 146 374 116 336Z',$L,3).P('M144 338C170 322 198 334 212 356C186 362 160 356 144 338Z','verm',0).Li('M182 332L176 358',5)),
 P('M216 404H264L240 426Z',$L,2),P('M176 446Q240 414 304 446Q298 500 240 510Q182 500 176 446Z','#5a1a16',4),P('M176 446L190 470L204 438L220 462L240 430L260 462L276 438L290 470L304 446Q240 414 176 446Z','claro',3).P('M196 490L208 470L224 500L240 478L256 500L272 470L284 490Q240 520 196 490Z','claro',3))); }

{ my $pp=join '',map{ Ci(r(10,470),r(120,420),r(3,9),$_%3?'ocre':'claro',$_%2?2:3) }1..46;
 carta('vento-po-de-ouro',$S{areia},['#c8502c',330,200,96],
 P('M-20 560C20 380 60 250 170 190C270 140 380 180 398 270C408 330 350 366 306 340C276 320 286 280 316 282C290 250 230 270 226 330C220 420 330 480 500 500V680H-20Z','ocre'),
 P('M-20 600C30 440 80 320 170 270C140 340 150 430 220 490C290 540 400 540 500 540V680H-20Z','ocre2'),
 Li('M30 470C60 360 110 270 190 234C260 206 340 220 360 270M60 540C90 440 130 360 176 310M150 560C150 500 160 470 178 440M250 600C230 580 214 560 206 536M350 610C320 600 300 590 284 574',6,'claro'),$pp,dunas('areia2','areia'),(map{Ci(r(10,470),r(560,630),r(3,6),'ocre',2)}1..14)); }

# ---------- deck Time Gai: equipamentos, Substituição e Pavão da Manhã. Neji e Tenten são representados por símbolos, sem retrato.
{ my $elos=join '',map{ my $x=150+$_*26; my $y=int(236-sin($_/7*3.14159)*92); Ci($x,$y,12,'prata',5).Ci($x,$y,4,$L,0) }0..7;
 carta('neutra-nunchaku',$S{tarde},['#e3b03c',@SOL],Li('M70 150C120 90 200 70 260 84M420 400C400 470 340 520 270 530',8,'claro'),
 Li('M150 236C176 180 208 148 240 144C272 148 304 180 332 236',6),G('translate(146 252) rotate(14)',P('M-24 0H24L30 250Q0 266 -30 250Z','verm'),Li('M-14 20L-18 236M10 20L12 236',3,'#7a1f16'),P('M-27 -14H27V22H-27Z','ocre2'),P('M-32 206H32V236H-32Z','ocre2')),
 G('translate(338 252) rotate(-22)',P('M-24 0H24L30 250Q0 266 -30 250Z','verm'),Li('M-14 20L-18 236M10 20L12 236',3,'#7a1f16'),P('M-27 -14H27V22H-27Z','ocre2'),P('M-32 206H32V236H-32Z','ocre2')),$elos); }

carta('neutra-bandagens-da-lotus',$S{rosa},['#f3e8cf',@SOL],
 G('translate(240 400)',map({ my $a=$_*24; my $e=1-abs($_)*.07; G("rotate($a) scale($e)",P('M0 0C-54 -60 -50 -150 0 -214C50 -150 54 -60 0 0Z',$_%2?'#e3a0a4':'rosa'),Li('M0 -30V-170',3,'#a8545c')) }(-4,4,-3,3,-2,2,-1,1,0))),
 P('M120 402C120 372 360 372 360 402V520C360 552 120 552 120 520Z','claro'),P('M120 402C120 432 360 432 360 402C360 372 120 372 120 402Z','papel'),Li('M160 402C160 418 320 418 320 402C320 388 176 388 184 402C190 412 290 412 290 402',4),
 Li('M122 446C180 470 300 470 358 446M122 484C180 508 300 508 358 484',4),P('M356 500C420 500 400 560 340 570C270 582 230 610 300 640L270 668C170 630 200 566 300 548C350 540 350 530 330 526Z','claro'),Li('M372 512C390 530 360 552 318 560',3));

carta('neutra-pesos-de-treino',$S{cinza},['#d06a2a',@SOL],P('M-20 560L60 540L130 566L210 536L300 566L390 538L500 562V680H-20Z','areia2'),Li('M150 566L96 610M210 556L196 640M300 566L330 630M350 560L420 606',5),
 map({ my($x,$y,$g)=@$_; G("translate($x $y) rotate($g)",P('M-74 -120Q0 -146 74 -120V120Q0 148 -74 120Z','marrom2'),map({ P("M@{[$_*34-13]} -98H@{[$_*34+13]}V98H@{[$_*34-13]}Z",'cinza',4).Li("M@{[$_*34-5]} -84V60",3,'claro') }(-1,0,1)),P('M-80 -72Q0 -50 80 -72V-44Q0 -22 -80 -44Z','preto',4),P('M-80 44Q0 66 80 44V72Q0 94 -80 72Z','preto',4),P('M-16 -62H16V-28H-16Z','ocre',4),P('M-16 54H16V88H-16Z','ocre',4)) }([148,420,-8],[334,430,10])),
 Li('M60 250V320M100 210V270M384 220V286M424 260V324',6,'claro'),nuvem(70,590,.7),nuvem(410,596,.8));

carta('neutra-jutsu-de-substituicao',$S{mata},['#e3b03c',@SOL],folhas(26,'verde'),nuvem(120,470,1.5),nuvem(360,480,1.6),
 G('translate(240 330) rotate(16)',P('M-62 -170V170C-62 200 62 200 62 170V-170Z','marrom2'),P('M-62 -170C-62 -200 62 -200 62 -170C62 -140 -62 -140 -62 -170Z','areia'),Li('M-40 -170C-40 -184 40 -184 40 -170C40 -156 -40 -156 -40 -170M-18 -170C-18 -176 18 -176 18 -170C18 -164 -18 -164 -18 -170',3),
  Li('M-40 -120C-34 -60 -46 0 -38 70M-10 -110C-4 -40 -14 30 -6 150M24 -118C30 -60 18 -10 26 40M46 -100V20M-34 100V170M30 80V170',4),P('M58 -40L118 -92L134 -70L62 6Z','marrom2'),Ci(127,-81,13,'areia',4)),
 kunai('translate(150 250) rotate(118) scale(.8)'),kunai('translate(330 420) rotate(-72) scale(.7)'),nuvem(240,560,1.7),nuvem(70,570,1.1),nuvem(420,580,1.1));

{ my $leq=join '',map{ my $a=$_*17; my $e=1.02-abs($_)*.03; G("translate(240 480) rotate($a) scale($e)",P('M0 -60C-46 -150 -48 -270 0 -370C48 -270 46 -150 0 -60Z',$_%2?'lar':'verm'),P('M0 -230C-24 -262 -22 -306 0 -340C22 -306 24 -262 0 -230Z','ocre',4),Ci(0,-282,10,'azul',3),Li('M0 -90V-216',3,'claro')) }(-5,5,-4,4,-3,3,-2,2,-1,1,0);
 carta('fogo-maito-gai-jonin--assinatura',$S{sangue},['#e3b03c',240,300,214],$leq,
 P('M240 330C214 330 206 356 216 378C226 410 176 440 172 500C168 560 206 600 240 600C274 600 312 560 308 500C304 440 254 410 264 378C274 356 266 330 240 330Z','ocre'),P('M218 350L196 364L218 370Z','claro',4),Ci(234,352,5,$L,0),
 Li('M240 330C236 312 226 304 218 296M242 330V290M246 330C250 312 260 304 268 298',4),Ci(217,293,6,'lar',3),Ci(242,287,6,'lar',3),Ci(270,295,6,'lar',3),Li('M200 490C214 510 214 530 206 552M240 470V560M280 490C266 510 266 530 274 552',4,'lar'),chamas('lar','ocre')); }

carta('fogo-neji-hyuga-genin',$S{roxo},['#e9dcc0',@SOL],map({ qq{<circle cx="240" cy="300" r="$_" fill="none" stroke="#5b4672" stroke-width="@{[$_%2?9:5]}" stroke-dasharray="@{[int($_*.9)]} @{[int($_*.32)]}"/>} }(131,164,197,232)),
 map({ G("translate(240 300) rotate(@{[$_*45+22]})",P('M0 -250C10 -226 10 -210 0 -190C-10 -210 -10 -226 0 -250Z','claro',3)) }0..7),
 mao('translate(248 330) scale(1.42)'),G('translate(240 640)',P('M-86 60V-60Q0 -36 100 -60V60Z','papel'),Li('M-86 -34Q0 -10 100 -34',4)),G('translate(234 364)',Ci(0,0,24,'#a9cfdc',4),Ci(0,0,9,'claro',0)));

carta('fogo-tenten-genin',$S{dia},['#d98a8c',@SOL],
 G('translate(240 470) rotate(-52) scale(.86)',espada('translate(0 0)')),G('translate(240 470) rotate(52) scale(.86)',lanca('translate(0 -60) scale(.9)')),
 G('translate(240 430) rotate(-26)',kunai('translate(0 -190) scale(1.15)')),G('translate(240 430) rotate(26)',kunai('translate(0 -190) scale(1.15)')),shuriken('translate(240 200) rotate(14) scale(.72)'),
 P('M96 430H384V560H96Z','claro'),Li('M124 462H356M124 494H300M124 526H336',4),Ci(330,508,16,'verm',4),P('M60 412H104V578H60Z','verde'),P('M376 412H420V578H376Z','verde'),P('M52 392H112V414H52ZM52 576H112V598H52ZM368 392H428V414H368ZM368 576H428V598H368Z','ocre2'));

# ---------- deck do Kakashi: artes simbólicas, só com objetos e cenário, até chegarem as ilustrações do usuário. O selo é liso.
$SELO=Li('M13 22H33M13 35H33M13 48H33',4,'claro');
sub arco { my($x,$y,$rx,$ry,$w,$c)=@_; Li("M@{[$x-$rx]} ${y}Q$x @{[$y-$ry]} @{[$x+$rx]} $y",$w,$c) }

carta('fogo-jonin-de-konoha',$S{noite},['#e9dcc0',352,150,54],montes('#24384c','#8fa3ab'),
 (map{ Ci(@$_,3,'claro',0) }([60,60],[130,110],[210,52],[280,96],[430,70],[40,170],[170,180])),
 P('M196 560L284 560L340 680H140Z','areia2',4),Li('M178 604H302M160 640H322',3),
 P('M92 236H132V610H92ZM348 236H388V610H348Z','marrom'),Li('M104 260V590M118 280V560M360 260V590M376 290V570',3),
 P('M84 596H140V624H84ZM340 596H396V624H340Z','cinza'),
 P('M70 284H410V312H70Z','marrom2'),P('M30 226Q240 172 450 226L464 196Q240 138 16 196Z','preto'),P('M52 230Q240 184 428 230V246Q240 202 52 246Z','marrom'),
 Li('M240 312V352',5),Ci(240,430,118,'rgba(240,176,70,.20)',0),Ci(240,430,92,'rgba(248,200,100,.32)',0),
 P('M210 352H270V368H210Z','preto'),P('M206 368C164 396 164 464 206 492H274C316 464 316 396 274 368Z','ocre'),
 P('M224 372C200 400 200 460 224 488H256C280 460 280 400 256 372Z','claro',0),Li('M182 404Q240 418 298 404M176 430Q240 444 304 430M184 458Q240 472 296 458',4),
 P('M210 492H270V508H210Z','preto'),Li('M240 508V540M232 540V556M240 540V562M248 540V556',4,'verm'),
 nuvem(60,600,.7,'#8fa3ab'),nuvem(430,606,.8,'#8fa3ab'));

{ my $br=join '',map{ my($x,$y,$t)=(r(16,464),r(120,600),r(5,12)); G("translate($x $y) rotate(@{[r(-50,10)]})",P("M@{[-$t]} 0Q0 @{[-$t]} @{[$t*1.6]} 0Q0 $t @{[-$t]} 0Z",$_%3?'lar':'ocre',2)) }1..44;
 carta('fogo-asuma-sarutobi-jonin',$S{tarde},['#e3b03c',150,210,96],montes('#6e4038','#d9a06a'),
 P('M-20 470C90 380 170 470 270 400C350 344 330 250 262 256C214 262 216 318 256 318C222 350 158 310 176 248C198 176 330 170 372 262C414 360 330 440 500 420V520C360 550 260 480 -20 560Z','claro'),
 P('M-20 560C120 500 220 570 330 530C400 504 440 520 500 500V590C400 600 330 640 210 610C120 590 60 620 -20 640Z','#cfd3c4'),
 Li('M-10 500C100 430 190 490 288 424C372 366 366 262 292 226M30 520C130 470 220 510 330 470M210 262C226 214 290 214 318 262M-10 596C110 548 210 600 330 566C390 548 440 552 490 540M60 600C140 580 200 596 260 596',4),
 Li('M20 340C80 318 120 330 160 348M330 160C380 150 420 164 460 190M40 400C70 392 100 396 124 408',6,'claro'),$br,chamas('verm','lar')); }

carta('fogo-yamato-capitao',$S{mata},['#e3b03c',@SOL],montes('verde2','verde'),
 P('M-20 460Q120 440 240 456T500 452V680H-20Z','mar',4),
 P('M150 560L132 150L186 138L206 560Z','marrom2'),P('M284 566L306 190L358 200L344 566Z','marrom2'),P('M84 262L398 214L404 256L90 306Z','marrom'),P('M104 388L388 356L392 394L108 428Z','marrom'),
 Li('M150 172L166 540M170 160L186 520M322 214L308 540M342 220L330 530M104 284L386 238M120 408L376 376',3),Ci(166,280,7,'ocre2',3),Ci(332,232,7,'ocre2',3),Ci(172,404,7,'ocre2',3),Ci(326,378,7,'ocre2',3),
 P('M20 600C40 500 30 420 84 372C126 336 150 372 126 398C96 420 100 500 112 600Z','marrom2'),P('M366 600C392 520 372 450 408 398C436 356 480 384 456 414C432 440 446 520 452 600Z','marrom2'),
 P('M190 610C196 540 176 500 214 470C250 440 290 460 270 486C244 500 256 550 262 610Z','marrom'),Li('M52 580C64 500 60 440 100 390M396 580C416 520 400 460 432 408M216 590C222 540 212 510 240 480',3),
 P('M126 372C150 340 178 346 190 362C170 382 146 386 126 372ZM408 380C392 344 368 340 352 352C364 376 386 388 408 380Z','verde',4),P('M186 138C196 102 226 96 246 106C236 134 212 146 186 138Z','verde',4),
 arco(70,604,64,20,5,'claro'),arco(228,614,72,22,5,'claro'),arco(410,604,64,20,5,'claro'),ondas('mar','azul',650));

{ my $folha=sub { my($x,$y,$e,$c)=@_; G("translate($x $y) scale($e)",P('M10 -4L78 -26C40 -48 -50 -46 -80 -14C-104 20 -40 44 14 40C70 36 100 10 90 -8Z',$c,5),Li('M4 0L-66 -8M4 2L-40 28M8 4L22 34M10 2L74 12M2 -4L-24 -32',3)) };
 carta('fogo-gamabunta-chefe-dos-sapos',$S{cinza},['#d06a2a',@SOL],montes('#4a5a62','#aab5b2'),nuvem(90,330,1.3,'#cfd3cc'),nuvem(380,346,1.4,'#cfd3cc'),nuvem(240,376,1.5),
 P('M-20 420Q60 380 130 418T280 414T420 410T520 420V680H-20Z','mar'),
 P('M-20 520C60 430 150 400 214 440C262 470 236 516 204 500C214 540 300 560 380 500C430 460 470 470 500 490V680H-20Z','azul'),
 Li('M10 526C70 460 150 430 204 456M40 556C110 510 160 500 190 520M300 552C360 540 400 506 450 500',5,'claro'),
 (map{ Ci(@$_,'claro',3) }([222,436,9],[246,452,7],[196,424,6],[260,480,6],[454,470,7],[478,480,5])),
 $folha->(110,590,1.05,'verde'),$folha->(340,610,1.2,'verde2'),$folha->(398,540,.6,'verde'),$folha->(60,450,.45,'verde2'),
 G('translate(340 582)',P('M0 6C-40 0 -52 -28 -50 -44C-26 -40 -10 -22 0 6ZM0 6C40 0 52 -28 50 -44C26 -40 10 -22 0 6Z','rosa',4),P('M0 8C-24 -16 -20 -50 0 -66C20 -50 24 -16 0 8Z','claro',4)),
 Li('M70 200L56 244M150 176L136 222M320 186L304 236M420 210L406 250M236 206L224 244',4,'claro')); }

carta('fogo-mangekyo-sharingan',$S{sangue},undef,
 (map{ my $a=$_*15; my $c=$_%2?168:206; G("translate(240 270) rotate($a)",P("M-13 -120Q@{[$_%3*6-6]} -@{[$c-20]} 0 -${c}Q8 -150 13 -120Z",$_%2?'lar':'verm',3)) }0..23),
 Ci(240,270,140,'verm',5),Ci(240,270,128,'ocre',0),Ci(240,270,118,'#17131a',4),Li('M150 214A106 106 0 0 1 216 168',5,'#6d1f1c'),
 (map{ Ci(@$_,3,'claro',0) }([50,80],[110,130],[380,90],[60,240],[440,260],[330,60])),
 nuvem(70,430,1.4,'#3a2a34'),nuvem(410,440,1.5,'#3a2a34'),nuvem(240,476,1.7,'#54343a'),nuvem(60,540,1.6,'#2a2028'),nuvem(420,556,1.6,'#2a2028'),nuvem(240,590,2.1,'#3a2a34'),P('M-20 610H500V680H-20Z','#2a2028',0));

# ---------- deck do Kakuzu: artes simbólicas, só com objetos e cenário, até chegarem as ilustrações do usuário.
sub chuva { my($c,$n)=@_; join '',map{ my($x,$y,$t)=(r(-10,500),r(10,620),r(22,46)); Li("M$x ${y}l@{[-int $t*.28]} $t",3,$c) }1..($n||46) }
sub luz { my($x,$y,$r,$c)=@_; $c||='248,200,100'; Ci($x,$y,$r,"rgba($c,.20)",0).Ci($x,$y,$r*.72,"rgba($c,.30)",0) }
sub lanterna { my($x,$y,$e,$c)=@_; G("translate($x $y) scale($e)",luz(0,0,92),P('M-24 -62H24V-48H-24Z','preto',4),P('M-28 -48C-62 -24 -62 26 -28 50H28C62 26 62 -24 28 -48Z',$c,5),P('M-12 -44C-28 -18 -28 20 -12 46H12C28 20 28 -18 12 -44Z','claro',0),Li('M-50 -18Q0 -8 50 -18M-52 6Q0 18 52 6M-44 30Q0 42 44 30',3.5),P('M-24 50H24V62H-24Z','preto',4)) }
sub vela { my($x,$y,$h,$acesa,$c)=@_; my $t=$y-$h; ($acesa?luz($x,$t-26,58):'').P("M@{[$x-17]} ${t}Q$x @{[$t-9]} @{[$x+17]} ${t}V${y}Q$x @{[$y+10]} @{[$x-17]} ${y}Z",$c||'claro',4).Li("M@{[$x-7]} @{[$t+4]}V@{[$t+$h*.34]}M@{[$x+8]} @{[$t+4]}V@{[$t+$h*.2]}",3).Li("M$x @{[$t-4]}V@{[$t-14]}",4)
 .($acesa?P("M$x @{[$t-50]}C@{[$x+17]} @{[$t-30]} @{[$x+12]} @{[$t-10]} $x @{[$t-10]}C@{[$x-12]} @{[$t-10]} @{[$x-15]} @{[$t-28]} $x @{[$t-50]}Z",'lar',4).P("M$x @{[$t-32]}C@{[$x+7]} @{[$t-22]} @{[$x+5]} @{[$t-13]} $x @{[$t-13]}C@{[$x-6]} @{[$t-13]} @{[$x-6]} @{[$t-22]} $x @{[$t-32]}Z",'ocre',0):Li("M$x @{[$t-18]}C@{[$x-12]} @{[$t-32]} @{[$x+12]} @{[$t-44]} $x @{[$t-60]}",3,'cinza')) }
sub anelo { my($x,$y,$rx,$ry,$w,$c)=@_; $c=$C{$c}||$c; qq{<ellipse cx="$x" cy="$y" rx="$rx" ry="$ry" fill="none" stroke="$c" stroke-width="$w"/>} }
sub chao { my($y,$c)=@_; P("M-20 ${y}Q120 @{[$y-16]} 240 ${y}T500 @{[$y-4]}V680H-20Z",$c,4) }
sub moeda { my($x,$y,$e)=@_; G("translate($x $y) scale($e)",Ci(0,0,22,'ocre',4),P('M-7 -7H7V7H-7Z','marrom',3)) }

carta('chuva-kakuzu',$S{noite},undef,montes('#1b2a40','#5f7f8c'),nuvem(70,470,1.1,'#5f7f8c'),nuvem(410,486,1.2,'#5f7f8c'),
 P('M-20 34H500V66H-20Z','marrom'),Li('M10 50H190M230 50H470',3),
 Li('M66 66C60 140 78 190 70 244M150 66C164 180 140 260 152 352M240 66C228 110 250 130 240 164M330 66C318 190 344 280 328 356M414 66C424 150 402 190 410 250',6,'#17131a'),
 Li('M150 66C120 120 104 130 70 176M330 66C360 110 380 150 410 186M152 280C200 330 280 330 328 284',4,'#17131a'),
 lanterna(70,306,.86,'lar'),lanterna(410,312,.86,'verm'),lanterna(152,418,.94,'ocre'),lanterna(328,422,.94,'azul'),lanterna(240,236,1.12,'verde'),
 chao(560,'#141b2a'),Li('M70 372C66 420 80 440 72 470M410 378C416 430 398 450 408 486M240 310C236 400 246 470 240 540',4,'#17131a'));

{ my @c=(['verde',240,140],['lar',104,250],['verm',376,250],['ocre',150,430],['azul',330,430]);
 carta('chuva-kakuzu--assinatura',$S{sangue},['#e3b03c',240,310,150],
 (map{ my($c,$x,$y)=@$_; map{ my $d=$_; my $mx=($x+240)/2+$d*($y-310)*.004; my $my=($y+310)/2-$d*($x-240)*.004; Li("M240 310Q$mx $my $x $y",7,'#17131a') }(-70,0,70) }@c),
 (map{ my $a=$_*30+12; G("translate(240 310) rotate($a)",Li('M0 -40C26 -110 -30 -170 6 -250C16 -290 -10 -320 4 -380',$_%2?4:7,'#17131a')) }0..11),
 Ci(240,310,54,'#17131a',5),Li('M200 292L278 330M206 334L272 288M240 262V358',4,'marrom2'),
 map{ lanterna($_->[1],$_->[2],.8,$_->[0]) }@c); }

carta('chuva-hidan',$S{sangue},['#b5301f',240,160,86],nuvem(60,250,1,'#3a2a34'),nuvem(420,262,1.1,'#3a2a34'),chao(300,'#2a2028'),
 anelo(240,460,186,92,24,'#17131a'),anelo(240,460,186,92,13,'prata'),(map{ Ci(r(60,420),r(360,570),r(2,5),'prata',0) }1..26),
 vela(240,384,74,1),vela(96,436,84,1),vela(384,436,84,1),vela(132,548,104,1),vela(348,548,104,1),
 P('M206 452L236 434L272 446L280 474L244 488L210 478Z','cinza'),Li('M222 456L240 448L262 456',3));

carta('chuva-hidan--assinatura',$S{roxo},['#b5301f',240,150,104],chao(270,'#2b2044'),
 anelo(240,440,206,132,26,'#17131a'),anelo(240,440,206,132,14,'prata'),anelo(240,440,164,102,6,'verm'),
 P('M96 452L118 398L170 386L206 418L200 470L150 492L108 484Z','cinza'),P('M280 470L276 414L318 384L372 398L388 452L356 490L306 494Z','#5b6570'),Li('M126 420L160 408M300 412L340 404',3),
 Li('M196 440C226 470 256 410 286 444',11,'#17131a'),Li('M196 440C226 470 256 410 286 444M112 442Q150 462 204 442M278 442Q330 464 386 446',6,'verm'),
 vela(60,560,70,1),vela(420,560,70,1),vela(240,606,60,1));

carta('chuva-hidan-imortal',$S{tarde},['#e3b03c',240,330,150],montes('#3a2028','#8d5a33'),chao(500,'#2a2028'),
 vela(76,560,70,0,'cinza'),vela(136,524,56,0,'cinza'),vela(404,560,74,0,'cinza'),vela(346,522,50,0,'cinza'),luz(240,190,140),
 P('M178 560C168 520 190 500 186 450C182 400 196 330 200 270Q240 250 280 270C286 330 296 390 294 440C292 496 312 520 302 560Q240 590 178 560Z','claro'),
 P('M200 272C196 310 212 330 206 372C202 396 188 392 190 366ZM280 272C284 330 268 350 276 410C280 434 296 428 294 400ZM232 262C226 300 240 320 234 352C230 370 246 372 248 350C252 320 246 300 252 262Z','papel',4),
 P('M150 560C140 540 170 530 200 536H290C324 530 340 546 330 566Q240 604 150 560Z','claro'),Li('M240 262V236',6),
 P('M240 104C290 168 280 240 240 240C200 240 196 176 240 104Z','lar'),P('M240 160C264 196 258 230 240 230C222 230 220 196 240 160Z','ocre',3));

carta('chuva-ninja-de-amegakure',$S{cinza},['#c9cdc8',130,150,58],
 P('M30 250H110V640H30ZM56 200H84V250H56Z','#4a5661'),P('M150 180H236V640H150ZM182 120H204V180H182Z','#39444f'),P('M276 280H350V640H276Z','#4a5661'),P('M372 210H456V640H372ZM404 160H424V210H404Z','#39444f'),
 P('M20 236H120V256H20ZM140 168H246V190H140ZM266 266H360V288H266ZM362 198H466V220H362Z','#2c2a33'),
 Li('M110 330H150M236 380H276M350 330H372M236 250C262 250 262 300 276 300',12,'#2c2a33'),
 (map{ my($x,$y)=@$_; P("M$x ${y}h16v24h-16Z",'ocre',3) }([50,290],[78,350],[50,410],[170,230],[204,290],[170,350],[204,420],[296,320],[318,390],[392,260],[424,320],[392,390])),
 P('M-20 540Q120 526 240 540T500 536V680H-20Z','mar'),(map{ arco(@$_,4,'claro') }([90,580,44,14],[250,600,60,18],[400,574,40,12],[170,560,30,9],[340,620,48,14])),chuva('claro',56));

{ my $fr=sub{ my($t,$liq,$n)=@_; G($t,P('M-26 -120H26V-40C80 -14 100 40 84 92Q70 130 0 130T-84 92C-100 40 -80 -14 -26 -40Z','rgba(220,232,226,.75)',5),P("M-88 ${n}Q-40 @{[$n-12]} 0 ${n}T88 ${n}C92 60 86 90 76 104Q54 122 0 122T-76 104C-86 90 -92 60 -88 ${n}Z",$liq,4),P('M-34 -138H34V-114H-34Z','marrom2',4),Li('M-62 10C-70 30 -72 50 -66 74',5,'claro'),Ci(20,60,9,'claro',3),Ci(-16,84,6,'claro',3),Ci(40,90,5,'claro',3)) };
 my $fo=sub{ my($t,$c)=@_; G($t,P('M0 0C-34 -40 -30 -100 0 -140C30 -100 34 -40 0 0Z',$c,4),Li('M0 -4V-120M0 -40L-16 -58M0 -40L16 -58M0 -70L-14 -88M0 -70L14 -88',3)) };
 carta('chuva-envenenador-de-ame',$S{mata},['#c9cdc8',@SOL],chuva('claro',22),(map{ $fo->("translate($$_[0] $$_[1]) rotate($$_[2]) scale(1.2)",$$_[3]) }([110,560,-34,'verde2'],[370,560,34,'verde2'],[60,600,-60,'verde'],[420,600,60,'verde'],[150,580,-12,'verde'],[330,580,12,'verde'])),
 $fr->('translate(240 380) scale(1.36)','roxo',20),chao(568,'marrom'),P('M150 590C190 570 300 570 340 588C360 606 300 622 240 620C180 620 130 606 150 590Z','roxo',4),Li('M190 596Q220 588 250 594',4,'claro'));
 carta('chuva-destilador-de-venenos',$S{roxo},['#d9cbc4',330,160,70],P('M-20 540H500V680H-20Z','marrom'),Li('M0 566H480M40 604H440',3),
 Li('M150 196C200 110 300 130 330 250C340 290 344 310 344 340',22,'#221c1c'),Li('M150 196C200 110 300 130 330 250C340 290 344 310 344 340',12,'prata'),
 luz(150,470,80,'240,120,60'),P('M150 420C186 462 180 520 150 520C120 520 114 470 150 420Z','lar',4),P('M150 460C166 484 164 512 150 512C136 512 134 486 150 460Z','ocre',0),P('M110 516H190V544H110Z','areia2',4),
 Li('M70 420H230M84 420V540M216 420V540',9),$fr->('translate(150 320) scale(.82)','verde',0),$fr->('translate(344 438) scale(.8)','roxo',40),
 (map{ Ci(@$_,'claro',3) }([120,160,7],[104,126,10],[132,96,6]))); }

carta('chuva-protetor-da-chuva',$S{noite},undef,chuva('#8fa3ab',60),chao(560,'#1b2a40'),
 Li('M240 250V560C240 600 190 600 190 566',18),Li('M240 250V560C240 600 190 600 190 566',9,'marrom2'),
 P('M34 300C60 130 170 84 240 84C310 84 420 130 446 300Q412 276 378 300Q344 276 310 300Q275 276 240 300Q205 276 170 300Q136 276 102 300Q68 276 34 300Z','verm'),
 P('M170 300C172 200 200 110 240 84C280 110 308 200 310 300Q275 276 240 300Q205 276 170 300Z','claro',4),P('M102 300C112 200 170 112 240 84C196 120 172 200 170 300Q136 276 102 300ZM378 300C368 200 310 112 240 84C284 120 308 200 310 300Q344 276 378 300Z','#8a2418',4),
 P('M228 60H252V92H228Z','preto',4),luz(240,430,110),P('M206 420H274V500H206Z','ocre',4),Li('M206 446H274M206 474H274M240 420V500',3),P('M198 406H282V422H198ZM198 498H282V514H198Z','preto',4),
 arco(90,604,50,14,4,'claro'),arco(390,600,56,16,4,'claro'));

{ my $carta=sub{ my($t)=@_; G($t,P('M-54 -34H54V34H-54Z','claro',4),Li('M-54 -34L0 8L54 -34',4),Ci(0,6,10,'verm',3)) };
 carta('chuva-recrutador-da-akatsuki',$S{noite},['#e9dcc0',360,120,50],montes('#24384c','#8fa3ab'),chao(520,'#1b2a40'),
 P('M170 660C190 590 220 560 236 520H262C280 560 320 600 350 660Z','areia2',4),P('M222 180H250V540H222Z','marrom2'),P('M250 226H392L424 252L392 278H250ZM222 306H100L68 332L100 358H222Z','marrom'),Li('M270 252H380M112 332H206',3),
 Li('M236 180V150H160V190',7),lanterna(160,244,.72,'ocre'),$carta->('translate(350 400) rotate(-14)'),$carta->('translate(110 446) rotate(12) scale(.9)'),$carta->('translate(364 520) rotate(8) scale(.8)'),chuva('#8fa3ab',22)); }

{ my $fl=sub{ my($t,$c)=@_; G($t,P('M-58 -78H58L54 84L30 76L8 86L-20 76L-58 84Z','papel',4),Li('M-38 -52H38',7),Li('M-38 -24H36M-38 -2H28M-38 20H36',4),moeda(0,50,.7),Ci(0,-72,7,$c||'verm',3)) };
 carta('chuva-cacador-de-recompensas',$S{tarde},undef,P('M30 70H450V470H30Z','marrom2'),Li('M30 170H450M30 270H450M30 370H450',4),P('M44 40H78V640H44ZM402 40H436V640H402Z','marrom'),
 $fl->('translate(160 180) rotate(-6)'),$fl->('translate(316 200) rotate(5) scale(1.06)','ocre'),$fl->('translate(170 360) rotate(4) scale(1.02)'),$fl->('translate(318 376) rotate(-5) scale(.94)'),chao(540,'#3a2028'),
 P('M180 600C150 540 190 500 220 500L206 474H284L268 500C304 504 334 548 302 600Q240 626 180 600Z','areia2'),Li('M212 500H276',7,'verm'),moeda(130,600,1),moeda(352,596,1.05),moeda(384,618,.9),moeda(98,620,.8),moeda(242,560,1.2)); }

carta('chuva-livro-de-recompensas',$S{areia},undef,P('M-20 420H500V680H-20Z','marrom'),Li('M0 470H480M0 560H480',3),luz(400,250,120),vela(400,430,90,1),
 G('translate(226 380) rotate(-5)',P('M-196 -120H196V136H-196Z','#5a2a20'),P('M0 -112C-50 -140 -130 -136 -182 -116V116C-130 100 -50 98 0 124C50 98 130 100 182 116V-116C130 -136 50 -140 0 -112Z','papel'),Li('M0 -112V124',4),
 (map{ my $y=$_*32-76; Li("M-158 ${y}Q-90 @{[$y-10]} -28 @{[$y+6]}M28 @{[$y+6]}Q90 @{[$y-10]} 158 $y",4) }0..5),Li('M-164 -14L-24 -6M30 58L160 50',5,'verm'),P('M130 -140L156 -140L156 -40L143 -56L130 -40Z','verm',4)),
 G('translate(380 520) rotate(38)',P('M-8 -130H8V40H-8Z','marrom2',4),P('M-12 40H12C16 70 6 84 0 100C-6 84 -16 70 -12 40Z','preto',4)),moeda(80,570,1.2),moeda(124,590,1.2),moeda(100,548,1.2),moeda(250,596,1));

carta('chuva-guarda-costas-de-hanzo',$S{cinza},['#c9cdc8',@SOL],P('M20 200H90V640H20ZM390 200H460V640H390Z','#4a5661'),Li('M20 280H90M20 360H90M20 440H90M20 520H90M390 280H460M390 360H460M390 440H460M390 520H460M54 200V280M54 360V440M424 280V360M424 440V520',4),
 P('M4 170Q240 96 476 170L456 214Q240 150 24 214Z','preto'),P('M90 210H240V600H90ZM240 210H390V600H240Z','marrom2'),Li('M128 210V600M166 210V600M204 210V600M278 210V600M316 210V600M354 210V600',3),
 P('M90 260H390V290H90ZM90 520H390V550H90Z','#5b6570',4),(map{ Ci($_,275,6,'prata',3).Ci($_,535,6,'prata',3) }(110,160,210,270,320,370)),
 P('M70 380H410V430H70Z','marrom'),Li('M90 404H390',3),P('M130 366H166V444H130ZM314 366H350V444H314Z','#5b6570',4),P('M206 350H274V460H206Z','#39444f',5),Ci(240,392,13,'preto',3),P('M234 396H246L250 432H230Z','preto',0),
 nuvem(70,606,1.1,'#cfd3cc'),nuvem(250,626,1.3,'#cfd3cc'),nuvem(420,604,1.1,'#cfd3cc'));

{ my $raiz=sub{ my($d,$w)=@_; Li($d,$w+9).Li($d,$w,'claro') };
 carta('chuva-zetsu-branco',$S{mata},['#c9cdc8',@SOL],montes('verde2','verde'),chao(430,'marrom'),
 $raiz->('M150 640C140 540 190 480 160 400C140 340 180 290 150 230',20),$raiz->('M330 640C350 550 300 500 324 420C340 350 300 310 326 250',20),$raiz->('M240 640C230 560 262 480 238 390C220 320 262 240 236 150',30),
 $raiz->('M160 400C120 390 100 350 70 356M324 420C370 410 380 370 416 380M238 390C280 360 270 320 300 300M242 290C210 260 214 220 188 206M156 520C110 520 90 480 50 500M322 530C370 520 390 560 440 540',11),
 Li('M238 600C236 540 254 480 238 420M232 340C236 290 246 250 238 200',4,'cinza'),P('M-20 540C60 510 110 560 180 548C240 540 300 570 360 548C410 534 450 556 500 540V680H-20Z','#4a2f20'),(map{ Ci(r(20,460),r(576,630),r(4,9),'areia2',3) }1..16));
 carta('ficha-zetsu',$S{mata},['#c9cdc8',240,250,130],chao(470,'marrom'),$raiz->('M240 560C226 500 262 450 240 380C230 340 250 320 244 290',18),$raiz->('M240 420C200 410 190 380 160 384M242 380C280 370 280 340 312 344',9),
 P('M244 296C200 290 176 250 184 210C226 214 250 250 244 296ZM244 296C290 286 314 244 302 200C262 208 238 250 244 296Z','claro'),Li('M240 286C224 264 210 246 196 226M248 284C264 258 278 238 292 216',3),
 P('M130 560C160 500 210 520 240 512C280 520 330 500 352 560Q240 590 130 560Z','#4a2f20'),(map{ Ci(r(30,450),r(580,630),r(4,9),'areia2',3) }1..12));
 carta('chuva-zetsu-espiao',$S{noite},undef,(map{ P("M$$_[0] -20C@{[$$_[0]+14]} 200 @{[$$_[0]-10]} 420 $$_[0] 660H@{[$$_[0]+$$_[1]]}C@{[$$_[0]+$$_[1]+10]} 420 @{[$$_[0]+$$_[1]-14]} 200 @{[$$_[0]+$$_[1]]} -20Z",$$_[2],4) }([14,40,'#1b2a40'],[90,30,'#24384c'],[372,34,'#24384c'],[430,44,'#1b2a40'])),
 P('M130 660C170 560 150 440 160 330C166 220 140 120 150 -20H334C340 110 316 220 324 330C332 450 310 560 356 660Z','marrom'),Li('M176 20C182 160 172 220 180 300M306 20C300 140 312 200 304 290M182 520C186 570 172 610 166 640M302 520C300 570 312 610 320 640M240 20V170',4),
 P('M240 214C300 230 306 330 292 400C284 454 262 480 240 482C214 480 194 452 188 400C176 326 184 228 240 214Z','#17131a'),luz(240,360,90),Ci(240,360,24,'ocre',4),Ci(240,360,11,'claro',0),
 $raiz->('M110 660C130 600 170 590 176 520M370 660C350 610 316 590 306 530M240 660C250 620 230 580 244 540',11),nuvem(50,590,1.1,'#5f7f8c'),nuvem(436,596,1.1,'#5f7f8c'),(map{ Ci(@$_,4,'ocre',0) }([60,180],[410,120],[396,300],[84,380],[440,420],[30,300]))); }

carta('chuva-hanzo-lider-de-ame',$S{roxo},['#d9cbc4',330,150,62],montes('#3a2f5a','#7a6796'),P('M-20 430Q120 418 240 430T500 426V680H-20Z','#33406a'),
 nuvem(70,400,1.3,'#8d78ad'),nuvem(400,410,1.4,'#8d78ad'),
 P('M120 520C150 480 200 476 240 480C290 474 340 486 362 520Q240 548 120 520Z','#4a5661'),P('M206 500H274V476H206Z','cinza'),P('M224 476V400H256V476Z','cinza'),P('M190 400H290V378H190Z','cinza'),luz(240,342,80),P('M204 378V306H276V378Z','cinza'),P('M222 366V322H258V366Z','ocre',4),P('M168 306Q240 226 312 306Q240 288 168 306Z','#5b6570'),Ci(240,250,13,'cinza',4),
 Li('M206 560Q240 552 274 560M190 584Q240 572 290 584',5,'ocre'),nuvem(50,540,1.3,'roxo'),nuvem(430,552,1.4,'roxo'),nuvem(150,612,1.5,'#7a6796'),nuvem(350,622,1.5,'#7a6796'),nuvem(240,650,1.3,'#8d78ad'));

{ my $tira=sub{ my($t,$a)=@_; G($t,P('M-22 0H22V104L0 94L-22 104Z','papel',4),P('M-22 0H22V16H-22Z','verm',3),Li('M-10 34H10M-10 52H10M-10 70H10',4),$a?Li('M0 96C10 112 -8 118 4 134',4).luz(4,140,30,'240,120,60').Ci(4,140,8,'lar',3):'') };
 carta('chuva-campo-de-selos',$S{tarde},['#e3b03c',240,230,120],montes('#3a2028','#8d5a33'),chao(470,'verde2'),
 P('M34 150H58V640H34ZM422 150H446V640H422Z','marrom2'),Li('M46 190Q240 270 434 190M46 330Q240 420 434 330',7),
 (map{ $tira->("translate($$_[0] $$_[1]) rotate($$_[2]) scale(1.05)",$$_[3]) }([104,212,-6,0],[172,228,4,1],[240,232,-3,0],[308,228,6,0],[376,212,-4,1],[138,360,5,1],[206,374,-5,0],[274,374,4,1],[342,360,-6,0])),
 (map{ my $x=$_*34-10; P("M$x 660L@{[$x+8]} @{[r(540,590)]}L@{[$x+20]} 660Z",$_%2?'verde':'verde2',3) }0..14)); }

{ my $copo=sub{ my($x,$y)=@_; G("translate($x $y)",P('M-74 -30C-70 44 -36 70 0 70C36 70 70 44 74 -30Z','preto'),qq{<ellipse cx="0" cy="-30" rx="74" ry="24" fill="#b5301f" stroke="$L" stroke-width="5"/>},P('M-28 70H28L36 88H-36Z','preto',4),Li('M-40 -34Q-10 -44 22 -38',4,'claro'),Li('M-54 6C-46 30 -34 44 -20 52',4,'cinza')) };
 carta('chuva-pacto-de-sangue',$S{sangue},['#e9dcc0',240,180,96],nuvem(70,240,1.1,'#3a2a34'),nuvem(414,250,1.1,'#3a2a34'),P('M-20 440H500V680H-20Z','marrom'),Li('M0 500H480M0 590H480',3),
 P('M60 470H420L446 560H34Z','claro',4),$copo->(136,430),$copo->(344,430),Li('M136 470C170 560 220 500 240 520C262 500 310 560 344 470',13),Li('M136 470C170 560 220 500 240 520C262 500 310 560 344 470',7,'verm'),
 Li('M240 520C200 480 196 540 240 522C284 540 280 480 240 520M238 524L216 580M242 524L266 582',11),Li('M240 520C200 480 196 540 240 522C284 540 280 480 240 520M238 524L216 580M242 524L266 582',6,'verm')); }

carta('chuva-pele-de-ferro',$S{areia},['#d06a2a',@SOL],dunas('areia','areia2'),
 P('M70 580L60 420L120 270L230 180L350 220L420 360L414 580Z','marrom2'),Li('M96 540L90 430L130 330M150 560L170 470M380 540L388 420',4),
 P('M150 288L236 216L328 246L372 340L250 370L140 352Z','#5b6570'),P('M128 366L250 384L376 354L384 470L252 494L124 470Z','#6d7780'),P('M128 484L252 508L384 484L380 578H130Z','#5b6570'),
 (map{ Ci(@$_,8,'prata',3) }([170,300],[238,240],[318,264],[352,334],[164,342],[146,386],[146,456],[250,402],[250,476],[364,374],[366,452],[148,502],[252,526],[366,500],[150,560],[364,560])),
 Li('M196 296L230 266M276 412L340 398M172 408L210 414M290 540L340 532',5,'claro'),
 P('M60 420L20 470L30 580H74ZM420 440L456 490L450 580H410Z','marrom'),nuvem(60,606,.8,'areia'),nuvem(420,610,.9,'areia'));

# ---------- deck da Konan: artes simbólicas, só com papel, chuva e cenário, até chegarem as ilustrações do usuário.
sub papel { my($x,$y,$a,$e,$c)=@_; G("translate($x $y) rotate($a) scale($e)",P('M-26 -34Q0 -46 28 -36L24 32Q-2 24 -30 36Z',$c||'claro',4),Li('M-14 -20Q2 -26 16 -22M-15 -4Q0 -10 14 -6M-17 12Q-2 6 12 10',3,'cinza')) }
sub brasa { my($x,$y,$a,$e)=@_; G("translate($x $y) rotate($a) scale($e)",P('M-26 -34Q0 -46 28 -36L24 14L10 6L2 24L-12 12L-29 26Z','papel',4),P('M24 14L10 6L2 24L-12 12L-29 26L-28 10L-12 0L2 10L12 -6L25 0Z','lar',3)) }

carta('chuva-konan',$S{noite},['#e9dcc0',300,190,92],montes('#1b2a40','#5f7f8c'),chuva('#5f7f8c',34),P('M-20 520Q120 508 240 520T500 516V680H-20Z','#141b2a',4),
 (map{ arco(@$_,4,'#5f7f8c') }([100,580,60,16],[370,570,66,18],[230,620,80,20])),
 (map{ my $t=$_/30; my $a=$t*15; my $w=40+190*$t; papel(240+int($w*cos $a),int(560-470*$t+26*sin $a),int($a*57)%360,.42+.72*$t,$_%4==1?'papel':'claro') }0..30));

carta('chuva-konan--assinatura',$S{sangue},['#e3b03c',240,250,120],luz(240,250,220),nuvem(70,200,1.2,'#3a2a34'),nuvem(414,190,1.2,'#3a2a34'),
 (map{ my($y,$n,$e)=@$_; map{ my $x=$_*(520/$n)-10+r(-10,10); r(0,10)>4?brasa($x,$y+r(-16,16),r(-60,60),$e):papel($x,$y+r(-16,16),r(-70,70),$e,'papel') }0..$n }([372,13,.56],[418,11,.74],[474,9,.96],[536,8,1.2],[604,7,1.5])),
 (map{ Ci(r(20,460),r(60,360),r(3,7),$_%2?'ocre':'lar',0) }1..34),brasa(110,300,30,.7),brasa(360,310,-40,.72),papel(250,120,20,.6),brasa(180,190,-20,.6),papel(330,220,50,.6));

carta('chuva-konan-jovem',$S{cinza},['#c9cdc8',340,150,60],chuva('claro',40),P('M-20 330H500V400H-20Z','#4a5661',4),Li('M40 330V400M130 330V400M220 330V400M310 330V400M400 330V400',4),P('M-20 400Q120 390 240 400T500 396V680H-20Z','mar',4),
 (map{ arco(@$_,4,'claro') }([240,560,170,34],[240,560,120,22],[80,450,44,12],[410,460,50,13],[90,630,46,12],[420,630,44,12])),
 P('M240 360L318 500H162Z','claro'),P('M240 360L262 500H162Z','papel',4),P('M96 468L190 500H290L384 468L330 566H150Z','claro'),P('M96 468L190 500H290L330 566H150Z','papel',4),Li('M190 500L240 566L290 500',4),
 lanterna(420,250,.7,'ocre'),Li('M420 -10V206',5));

{ my $tira=sub{ my($t,$c)=@_; G($t,P('M-24 -84H24V84H-24Z',$c||'papel',4),P('M-24 -84H24V-66H-24Z','verm',3),Li('M-12 -46H12M-12 -26H12M-12 -6H12M-12 14H6',4)) };
 carta('chuva-mestre-dos-selos',$S{roxo},undef,P('M30 60H450V300H30Z','#39305a'),Li('M135 60V300M240 60V300M345 60V300M30 140H450M30 220H450',5,'marrom'),P('M-20 340H500V680H-20Z','marrom'),Li('M0 430H480M0 530H480M0 620H480',3),
 luz(400,250,120),vela(400,372,92,1),(map{ P("M50 @{[392-$_*13]}H170L176 @{[404-$_*13]}H44Z",$_%2?'papel':'claro',3) }0..8),
 $tira->('translate(150 500) rotate(-12)'),$tira->('translate(226 510) rotate(-2)','claro'),$tira->('translate(302 502) rotate(9)'),
 P('M356 470H452V580H356Z','#17131a'),P('M368 482H440V540H368Z','#33406a',3),Li('M380 506Q404 494 430 508',4,'claro'),
 G('translate(300 420) rotate(58)',P('M-8 -130H8V34H-8Z','marrom2',4),P('M-12 34H12C16 62 6 78 0 94C-6 78 -16 62 -12 34Z','preto',4))); }

{ my $cata=sub{ my($x,$y,$a,$e)=@_; G("translate($x $y) rotate($a) scale($e)",(map{ G("rotate(@{[$_*90]})",P('M0 0L0 -96L70 -96L0 0Z','claro'),P('M0 0L0 -96L32 -52Z','papel',4)) }0..3),Ci(0,0,12,'verm',4)) };
 carta('chuva-shuriken-de-papel',$S{noite},undef,montes('#24384c','#8fa3ab'),chuva('#8fa3ab',44),chao(560,'#1b2a40'),
 Li('M-10 560C60 470 110 420 190 350M-10 480C60 420 110 380 170 330M40 610C110 520 160 460 230 400',5,'claro'),
 $cata->(290,260,18,1.5),$cata->(108,170,40,.62),$cata->(390,470,-14,.7),papel(70,330,30,.5),papel(210,520,-30,.56),papel(410,110,20,.5)); }

carta('chuva-desfazer-em-papel',$S{mata},['#c9cdc8',@SOL],chuva('claro',26),chao(570,'verde2'),
 Li('M196 210L250 590',16),Li('M196 210L250 590',8,'marrom2'),
 P('M20 320C16 190 90 110 190 96C230 92 262 104 286 122L262 150L290 176L258 206L280 240L246 262Q224 262 206 290Q170 270 146 306Q110 284 84 318Q50 296 20 320Z','verm'),
 Li('M190 96C130 150 100 220 84 318M190 96C160 170 150 230 146 306M190 96C196 160 204 220 206 290',4),P('M180 74H200V100H180Z','preto',4),
 (map{ my($x,$y,$a,$e,$c)=@$_; papel($x,$y,$a,$e,$c) }([300,150,20,.7,'verm'],[318,226,-24,.72,'claro'],[352,120,40,.66,'claro'],[372,190,-10,.74,'verm'],[398,268,30,.8,'claro'],[340,310,-40,.7,'papel'],[428,160,12,.6,'papel'],[446,340,-20,.8,'verm'],[384,384,16,.8,'claro'],[300,400,-14,.6,'claro'],[440,450,40,.78,'papel'],[360,480,-30,.7,'claro'],[120,440,20,.54,'papel'],[420,540,8,.8,'claro'])));
