
package placement_tracker.backend.Model;

import java.time.LocalDate;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "user_profile")
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String profilePhoto;
    private String phone;
    private String address;
    private String city;
    private String state;
    private String country;
    private String pincode;
    private LocalDate dateOfBirth;
    private String gender;
    private String linkedin;
    private String github;
    private String leetcode;
    private String gfg;
    private String bio;

    @OneToOne
    @JoinColumn(name = "register_id", unique = true, nullable = false)
    private Register register;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProfilePhoto() {
        return profilePhoto;
    }

    public void setProfilePhoto(String profilePhoto) {
        this.profilePhoto = profilePhoto;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getLinkedin() {
        return linkedin;
    }

    public void setLinkedin(String linkedin) {
        this.linkedin = linkedin;
    }

    public String getGithub() {
        return github;
    }

    public void setGithub(String github) {
        this.github = github;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public Register getRegister() {
        return register;
    }

    public void setRegister(Register register) {
        this.register = register;
    }

	public String getLeetcode() {
		return leetcode;
	}

	public void setLeetcode(String leetcode) {
		this.leetcode = leetcode;
	}

	public String getGfg() {
		return gfg;
	}

	public void setGfg(String gfg) {
		this.gfg = gfg;
	}

	@Override
	public String toString() {
		return "UserProfile [id=" + id + ", profilePhoto=" + profilePhoto + ", phone=" + phone + ", address=" + address
				+ ", city=" + city + ", state=" + state + ", country=" + country + ", pincode=" + pincode
				+ ", dateOfBirth=" + dateOfBirth + ", gender=" + gender + ", linkedin=" + linkedin + ", github="
				+ github + ", leetcode=" + leetcode + ", gfg=" + gfg + ", bio=" + bio + ", register=" + register + "]";
	}
	
    
}
