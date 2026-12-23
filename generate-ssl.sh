sudo apt update
# sudo apt install certbot python3-certbot-nginx -y
# sudo certbot --nginx -d nuku.com -d www.nuku.com

sudo apt install certbot -y
sudo certbot certonly --standalone -d nuku.com

sudo certbot renew --dry-run


sudo certbot certonly \
  --standalone \
  --preferred-profile shortlived \
  --ip-address 165.232.183.90
