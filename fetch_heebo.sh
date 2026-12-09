UA="Mozilla/5.0 (Windows NT 6.1; WOW64; Trident/7.0; rv:11.0) like Gecko"
CSS=$(curl -sL -A "$UA" "https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800&display=swap")
echo "$CSS" > src/assets/fonts/heebo/heebo.css.txt
weights="400 500 600 700 800"
for w in $weights; do
  url=$(echo "$CSS" | grep -A1 "font-weight: $w;" | grep -o "https://fonts.gstatic.com[^)]*")
  echo "weight $w -> $url"
  curl -sL "$url" -o "src/assets/fonts/heebo/Heebo-$w.woff"
done
