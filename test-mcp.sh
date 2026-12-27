npx @modelcontextprotocol/inspector --server-url https://nuku-api.fantastixpng.xyz/mcp --transport http
npx @modelcontextprotocol/inspector --server-url http://localhost:5000/mcp --transport http


ssh-keygen -t ed25519 -C "chrisaugu61@gmail.com"
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub
ssh -T git@github.com
