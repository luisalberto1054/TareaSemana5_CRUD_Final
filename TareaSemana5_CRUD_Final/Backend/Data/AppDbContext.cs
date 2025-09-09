using Microsoft.EntityFrameworkCore;
using TareaSemana5Api.Models;

namespace TareaSemana5Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Producto> Productos => Set<Producto>();
        public DbSet<AppUser> Users => Set<AppUser>();
    }
}
