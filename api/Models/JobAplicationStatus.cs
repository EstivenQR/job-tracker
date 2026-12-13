namespace Api.Models;

public enum ApplicationStatus
{
    Wishlist,
    Applied,
    InterView,
    Offer,
    Rejected
}

public class JobApplication
{
    public int Id { get; set; }
    public string? UserId { get; set; }
    public AppUser? User { get; set; }
    
    public string Company { get; set; } = "";
    public string Position { get; set; } = "";
    public string? Url { get; set; }
    public ApplicationStatus Status { get; set; } = ApplicationStatus.Wishlist;
    public string? Notes { get; set; }
    public DateOnly? AppliedAt { get; set; }
    public DateOnly? FollowUpAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}