using Api.Data;
using Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/applications")]
public class ApplicationsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<JobApplication>>> GetAll([FromQuery] ApplicationStatus? status)
    {
        var query = db.Applications.AsNoTracking();
        if (status is not null)
            query = query.Where(a => a.Status == status);

        return await query.OrderByDescending(a => a.CreatedAt).ToListAsync();
    }

    [HttpGet("{id:int}")] // Busca por su id
    public async Task<ActionResult<JobApplication>> GetById(int id)
    {
        var item = await db.Applications.FindAsync(id);
        return item is null ? NotFound() : item;
    }

     [HttpPost] // crea una nueva.
    public async Task<ActionResult<JobApplication>> Create(ApplicationRequest request)
    {
        var item = new JobApplication();
        Apply(item, request);
        db.Applications.Add(item);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
    }

    [HttpPut("{id:int}")] // reemplaza los datos de una existente.
    public async Task<ActionResult<JobApplication>> Update(int id, ApplicationRequest request)
    {
        var item = await db.Applications.FindAsync(id);
        if (item is null) return NotFound();

        Apply(item, request);
        await db.SaveChangesAsync();
        return item;
    }

    [HttpPatch("{id:int}/status")] // cambia solo el estado.
    public async Task<ActionResult<JobApplication>> UpdateStatus(int id, StatusRequest request)
    {
        var item = await db.Applications.FindAsync(id);
        if (item is null) return NotFound();

        item.Status = request.Status;
        await db.SaveChangesAsync();
        return item;
    }

    [HttpDelete("{id:int}")] //borra una.
    public async Task<IActionResult> Delete(int id)
    {
        var item = await db.Applications.FindAsync(id);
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