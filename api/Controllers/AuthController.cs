using Api.Models;
using Api.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(
    UserManager<AppUser> userManager,
    TokenService tokenService
) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        var existingUser = await userManager.FindByEmailAsync(request.Email);

        if (existingUser is not null)
            return BadRequest(new { message = "Este correo ya está registrado." });

        var user = new AppUser
        {
            UserName = request.Email,
            Email = request.Email
        };

        var result = await userManager.CreateAsync(user, request.Password);

        if (!result.Succeeded)
            return BadRequest(new
            {
                errors = result.Errors.Select(e => e.Description)
            });

        var token = tokenService.CreateToken(user);

        return Ok(new
        {
            token,
            email = user.Email
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await userManager.FindByEmailAsync(request.Email);

        if (user is null)
            return Unauthorized(new { message = "Correo o contraseña incorrectos." });

        var passwordValid = await userManager.CheckPasswordAsync(
            user,
            request.Password
        );

        if (!passwordValid)
            return Unauthorized(new { message = "Correo o contraseña incorrectos." });

        var token = tokenService.CreateToken(user);

        return Ok(new
        {
            token,
            email = user.Email
        });
    }
}