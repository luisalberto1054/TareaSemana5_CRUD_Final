using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Http.Extensions;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using TareaSemana5Api.Data;
using TareaSemana5Api.Models;
using TareaSemana5Api.Utils;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection") ?? "Data Source=productos_auth.db"));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", p => p.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod().AllowCredentials());
});

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "auth_cookie";
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        options.Cookie.SameSite = SameSiteMode.None;
        options.LoginPath = "/api/unauthorized";
        options.Events.OnValidatePrincipal = context => System.Threading.Tasks.Task.CompletedTask;
        options.SlidingExpiration = true;
        options.ExpireTimeSpan = TimeSpan.FromHours(4);
    });

builder.Services.AddAuthorization();

var app = builder.Build();

// Ensure DB created and seed user/data
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    if (!db.Users.Any())
    {
        db.Users.Add(new AppUser { Username = "admin", PasswordHash = PasswordHasher.Hash("Admin123!"), DisplayName = "Administrador" });
        db.Users.Add(new AppUser { Username = "user", PasswordHash = PasswordHasher.Hash("User123!"), DisplayName = "Usuario Demo" });
        db.Productos.AddRange(new Producto { Nombre = "Lapicero", Descripcion = "Lapicero azul", Precio = 0.5m, Stock = 100 },
                             new Producto { Nombre = "Cuaderno", Descripcion = "Cuaderno A4 100 hojas", Precio = 2.5m, Stock = 50 });
        db.SaveChanges();
    }
}

app.UseSwagger();
app.UseSwaggerUI();
app.UseCors("AllowAngular");
app.UseHttpsRedirection();

// Simple XSRF middleware: expect header X-XSRF-TOKEN to match cookie XSRF-TOKEN for POST/PUT/DELETE
app.Use(async (context, next) =>
{
    if (HttpMethods.IsPost(context.Request.Method) || HttpMethods.IsPut(context.Request.Method) || HttpMethods.IsDelete(context.Request.Method))
    {
        var cookie = context.Request.Cookies["XSRF-TOKEN"];
        var header = context.Request.Headers["X-XSRF-TOKEN"].FirstOrDefault();
        if (string.IsNullOrEmpty(cookie) || string.IsNullOrEmpty(header) || cookie != header)
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            await context.Response.WriteAsJsonAsync(new { message = "Invalid XSRF token" });
            return;
        }
    }
    await next();
});

app.UseAuthentication();
app.UseAuthorization();

// Endpoints
app.MapGet("/", () => Results.Ok(new { ok = true, project = "TareaSemana5 API (Auth + SQLite)" }));

// Auth models
record LoginDto(string Username, string Password);

// Login: validate user, sign-in, set auth cookie (HttpOnly) and set XSRF-TOKEN cookie (readable by JS) and a username cookie for UI
app.MapPost("/api/login", async (LoginDto dto, HttpContext http, AppDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(dto.Username) || string.IsNullOrWhiteSpace(dto.Password))
        return Results.BadRequest(new { message = "Usuario y contraseña requeridos" });

    var user = db.Users.FirstOrDefault(u => u.Username == dto.Username);
    if (user is null || !PasswordHasher.Verify(dto.Password, user.PasswordHash))
        return Results.Unauthorized();

    var claims = new List<Claim> { new Claim(ClaimTypes.Name, user.Username), new Claim("displayName", user.DisplayName ?? user.Username) };
    var principal = new ClaimsPrincipal(new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme));

    var authProps = new AuthenticationProperties { IsPersistent = true, AllowRefresh = true, ExpiresUtc = DateTimeOffset.UtcNow.AddHours(4) };
    await http.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, principal, authProps);

    // set readable username cookie (for UI convenience) - short expiry
    http.Response.Cookies.Append("username", user.Username, new CookieOptions { HttpOnly = false, Secure = true, SameSite = SameSiteMode.None, Expires = DateTimeOffset.UtcNow.AddHours(4) });

    // set XSRF token cookie (readable by JS) so Angular's XSRF protection can send header automatically if configured
    var xsrf = System.Convert.ToBase64String(System.RandomNumberGenerator.GetBytes(32));
    http.Response.Cookies.Append("XSRF-TOKEN", xsrf, new CookieOptions { HttpOnly = false, Secure = true, SameSite = SameSiteMode.None, Expires = DateTimeOffset.UtcNow.AddHours(4) });

    return Results.Ok(new { message = "Autenticado", username = user.Username, displayName = user.DisplayName });
}).AllowAnonymous();

app.MapPost("/api/logout", async (HttpContext http) =>
{
    await http.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
    http.Response.Cookies.Delete("username", new CookieOptions { Secure = true, SameSite = SameSiteMode.None });
    http.Response.Cookies.Delete("XSRF-TOKEN", new CookieOptions { Secure = true, SameSite = SameSiteMode.None });
    return Results.Ok(new { message = "Sesión cerrada" });
}).RequireAuthorization();

app.MapGet("/api/me", (ClaimsPrincipal user) =>
{
    if (!user.Identity?.IsAuthenticated ?? true) return Results.Unauthorized();
    var name = user.Identity?.Name ?? "desconocido";
    return Results.Ok(new { authenticated = true, username = name, displayName = user.FindFirst("displayName")?.Value });
}).RequireAuthorization();

// Productos endpoints (protected for create/update/delete)
app.MapGet("/api/productos", async (AppDbContext db) => await db.Productos.OrderBy(p => p.Id).ToListAsync());

app.MapGet("/api/productos/{id:int}", async (int id, AppDbContext db) => await db.Productos.FindAsync(id) is Producto p ? Results.Ok(p) : Results.NotFound());

app.MapPost("/api/productos", async (Producto producto, AppDbContext db) =>
{
    db.Productos.Add(producto);
    await db.SaveChangesAsync();
    return Results.Created($"/api/productos/{producto.Id}", producto);
}).RequireAuthorization();

app.MapPut("/api/productos/{id:int}", async (int id, Producto input, AppDbContext db) =>
{
    var p = await db.Productos.FindAsync(id);
    if (p is null) return Results.NotFound();
    p.Nombre = input.Nombre; p.Descripcion = input.Descripcion; p.Precio = input.Precio; p.Stock = input.Stock;
    await db.SaveChangesAsync();
    return Results.Ok(p);
}).RequireAuthorization();

app.MapDelete("/api/productos/{id:int}", async (int id, AppDbContext db) =>
{
    var p = await db.Productos.FindAsync(id);
    if (p is null) return Results.NotFound();
    db.Productos.Remove(p);
    await db.SaveChangesAsync();
    return Results.Ok(new { message = "Eliminado" });
}).RequireAuthorization();

// helper endpoints
app.MapGet("/api/unauthorized", () => Results.Unauthorized());
app.MapGet("/api/forbidden", () => Results.StatusCode(StatusCodes.Status403Forbidden));

app.Run();
