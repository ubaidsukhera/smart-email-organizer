import dns from 'node:dns'

// optional: some home networks refuse the lookup Atlas addresses need (querySrv ECONNREFUSED);
// DNS_SERVERS=8.8.8.8,1.1.1.1 in .env makes Node ask those servers instead
if (process.env.DNS_SERVERS) {
  const servers = process.env.DNS_SERVERS.split(',').map(server => server.trim())
  dns.setServers(servers)
  dns.promises.setServers(servers)
}
