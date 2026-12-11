using System.ComponentModel.DataAnnotations;

namespace Api.Models;

public class ApplicationRequest
{
    [Required, MaxLength(200)]
    public string Company { get; set; } = "";

    [Required, MaxLength(200)]
    public string Position { get; set; } = "";

    [Url, MaxLength(500)]
    public string? Url { get; set; }

    public ApplicationStatus Status { get; set; } = ApplicationStatus.Wishlist;

    [MaxLength(2000)]
    public string? Notes { get; set; }

    public DateOnly? AppliedAt { get; set; }
    public DateOnly? FollowUpAt { get; set; }
}

public class StatusRequest
{
    public ApplicationStatus Status { get; set; }
}