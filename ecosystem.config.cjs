module.exports = {
  apps: [
    {
      name: 'agung-sundoro-digital',
      script: 'server.mjs',
      env: {
        NODE_ENV: 'production',
        PORT: 1012,
      },
    },
  ],
}
