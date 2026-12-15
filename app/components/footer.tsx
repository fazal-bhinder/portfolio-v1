import { RESUME_URL, socials } from "../data/links";
import { CopyEmail } from "./copy-email";

const label = "col-span-4 text-right lg:col-span-2 lg:col-start-7";
const value = "col-span-8 lg:col-span-4";

export function Footer() {
  return (
    <footer className="px-2.5 pb-8 pt-36 lg:pt-80">
      <div data-gl="text" className="rise-view grid grid-cols-12 gap-x-5 gap-y-5" data-links>
        <div className={label}>contact</div>
        <ul className={value}>
          <li>
            <CopyEmail />
          </li>
          {[...socials, { label: "Resume", href: RESUME_URL }].map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="lowercase">
                {link.label}
                <span className="out">&#8599;&#xFE0E;</span>
              </a>
            </li>
          ))}
        </ul>

        <div className={label}>
          design
          <br />
          development
        </div>
        <div className={value}>
          fazal singh
          <br />
          fazal singh
        </div>

        <div className={label}>sound</div>
        <div className={value}>made in your browser</div>

        <div className={label}>typography</div>
        <div className={value}>host grotesk</div>
      </div>

      <div data-gl="text" className="mt-20 grid grid-cols-12 gap-x-5">
        <div className="col-span-4 lg:col-span-6">fazal singh</div>
        <div className="col-span-4 text-right lg:col-span-2">open to work</div>
        <div className="col-span-4 text-right lg:col-span-4 lg:text-left">&copy;{new Date().getFullYear()}</div>
      </div>
    </footer>
  );
}
