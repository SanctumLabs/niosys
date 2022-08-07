rs.status();
db.createUser({
  user: 'niosysUser',
  pwd: 'niosysPassword',
  roles: [{ role: 'root', db: 'admin' }],
});
