using System.ComponentModel.DataAnnotations;

namespace TareaSemana5Api.Models
{
    public class AppUser
    {
        public int Id { get; set; }

        [Required, StringLength(100)]
        public string Username { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        [StringLength(100)]
        public string? DisplayName { get; set; }
    }
}
