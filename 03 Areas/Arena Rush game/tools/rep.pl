# usage: perl rep.pl target pairsfile ; pairs: OLD block, line "=====", NEW block, line "@@@@@"
my ($t,$p)=@ARGV; local $/; open F,"<",$t; my $s=<F>; close F; open P,"<",$p; my $q=<P>; close P;
my $n=0; for my $blk (split /\n\@\@\@\@\@\n?/, $q) { next unless $blk =~ /\S/; my ($a,$b)=split /\n=====\n/, $blk, 2; $b = "" unless defined $b; my $i=index($s,$a); if($i<0){ print STDERR "NOTFOUND: ".substr($a,0,80)."\n"; exit 1;} substr($s,$i,length($a))=$b; $n++; }
open F,">",$t; print F $s; close F; print "replaced $n\n";
