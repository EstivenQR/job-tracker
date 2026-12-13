using Api.Data;
using Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace Api.Controllers;

[ApiController]
[Route("api/applications")]
[Authorize]
public class ApplicationsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<JobApplication>>> GetAll([FromQuery] ApplicationStatus? status)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var query = db.Applications
            .AsNoTracking()
            .Where(a => a.UserId == userId);
        if (status is not null)
            query = query.Where(a => a.Status == status);

        return await query.OrderByDescending(a => a.CreatedAt).ToListAsync();
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<JobApplication>> GetById(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var item = await db.Applications
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        return item is null ? NotFound() : item;
    }

    [HttpPost] //Creación de postykacuibes
    public async Task<ActionResult<JobApplication>> Create(ApplicationRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var item = new JobApplication
        {
            UserId = userId
        };

        Apply(item, request);

        db.Applications.Add(item);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
    }

    [HttpPut("{id:int}")] // El update de datos
    public async Task<ActionResult<JobApplication>> Update(int id, ApplicationRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var item = await db.Applications
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (item is null) return NotFound();

        Apply(item, request);
        await db.SaveChangesAsync();

        return item;
    }

    [HttpPatch("{id:int}/status")] // Cambia solo el estado
    public async Task<ActionResult<JobApplication>> UpdateStatus(int id, StatusRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var item = await db.Applications
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (item is null) return NotFound();

        item.Status = request.Status;

        await db.SaveChangesAsync();

        return item;
    }

    [HttpDelete("{id:int}")] //Borra la solicitudes
    public async Task<IActionResult> Delete(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var item = await db.Applications
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (item is null) return NotFound();

        db.Applications.Remove(item);

        await db.SaveChangesAsync();

        return NoContent();
    }
    private static void Apply(JobApplication item, ApplicationRequest r)
    {
        item.Company = r.Company;
        item.Position = r.Position;
        item.Url = r.Url;
        item.Status = r.Status;
        item.Notes = r.Notes;
        item.AppliedAt = r.AppliedAt;
        item.FollowUpAt = r.FollowUpAt;
    }
}