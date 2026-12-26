# Servidor de testes: abre o jogo em http://localhost:8123, só neste computador.
# Rodar na pasta do jogo: perl ferramentas/servidor.pl      (outra porta: perl ferramentas/servidor.pl . 8124)
# O perl vem junto com o Git para Windows. Para desligar: Ctrl+C.
# POST /salva/<nome>.webp ou .png grava em imagens/. Serve para guardar as artes convertidas no navegador.
use strict; use warnings; use IO::Socket::INET; $|=1;
my $raiz=shift||'.'; my $porta=shift||8123;
my $s=IO::Socket::INET->new(LocalAddr=>'127.0.0.1',LocalPort=>$porta,Listen=>20,ReuseAddr=>1) or die "Nao abriu a porta $porta: $!\n";
my %t=(html=>'text/html; charset=utf-8',js=>'text/javascript; charset=utf-8',css=>'text/css; charset=utf-8',svg=>'image/svg+xml',webp=>'image/webp',jpg=>'image/jpeg',png=>'image/png',webmanifest=>'application/manifest+json');
print "Jogo em http://localhost:$porta\n";
while(my $c=$s->accept){
  binmode $c; my $l=<$c>; next unless $l; my $n=0;
  while(my $h=<$c>){ $n=$1 if $h=~/^Content-Length: (\d+)/i; last if $h=~/^\r?\n$/ }
  if($l=~m{^POST /salva/([a-z0-9-]+\.(?:webp|png)) } && $n<500000){
    my $q=$1; my $b; read $c,$b,$n;
    if($b=~/^(?:RIFF....WEBP|\x89PNG)/s){ open my $f,'>:raw',"$raiz/imagens/$q" or die $!; print $f $b; close $f }
    print $c "HTTP/1.1 200 OK\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"; close $c; next }
  my($p)=$l=~m{^GET /([^ ?]*)}; $p='' if !defined $p; $p.='index.html' if $p eq ''||$p=~m{/$};
  if($p!~/\.\./ && $p=~/\.(html|js|css|svg|webp|jpg|png|webmanifest)$/ && open(my $f,'<:raw',"$raiz/$p")){
    local $/; my $b=<$f>; my($e)=$p=~/\.(\w+)$/;
    print $c "HTTP/1.1 200 OK\r\nContent-Type: $t{$e}\r\nCache-Control: no-store\r\nContent-Length: ".length($b)."\r\nConnection: close\r\n\r\n$b" }
  else { print $c "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n" }
  close $c }
