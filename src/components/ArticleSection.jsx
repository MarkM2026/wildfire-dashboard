import './ArticleSection.css'

export default function ArticleSection() {
  return (
    <article>
      <section className="chart-card card article-section">
        <div className="chart-section">

          <div className="article-content">

            <h2>Global Wildfire Information System (2026) – <small>with minor processing by Our World in Data</small></h2>
            <ul>
              <li>Last updated: April 29, 2026</li>
              <li>Next expected update: June 2026</li>
              <li>Date range: 1 - 52</li>
              <li>Unit: hectares (ha)</li>
              <li>Retrived from:
                <a
                href="https://gwis.jrc.ec.europa.eu/apps/gwis.statistics/seasonaltrend"
                target="_blank"
                rel="noopener noreferrer"
                >
                https://gwis.jrc.ec.europa.eu/apps/gwis.statistics/seasonaltrend
                </a>
              </li>
            </ul>
            <p>
              A wildfire is an uncontrolled burn of vegetation, which includes the burning of forests, shrublands and 
              grasslands, savannas, and croplands.
            </p>
            <p>
              Wildfires can be caused by human activity — such as arson, unattended fires, or the loss of control of 
              planned burns — and natural causes, such as lightning.
            </p>
            <p>
              The spread of wildfires, once ignited, is determined by a range of factors, such as the amount and types 
              of dry vegetation in the surrounding area, wind direction and speed, moisture levels, and heat. The amount 
              of area burned by wildfires — and the impacts on ecosystems — is driven by a combination of weather patterns, 
              human activity, the management of vegetation and landscapes, and responses to suppress their spread.
            </p>
            <p>
              Humans are affected by wildfires both directly and indirectly. In most years, several hundred people die 
              directly from the fire. Far more — typically tens or hundreds of thousands are evacuated, or in some cases, 
              permanently displaced from their homes. Wildfires also emit particulates and local air pollutants that are 
              damaging to human health. These fires also emit carbon dioxide — a drive of climate change — and can disrupt 
              or damage ecosystems.
            </p>
            <p>
              On this page, we look at data on wildfires' extent and how they are changing over time.
            </p>
            <p>
              The dataset provides a weekly comprehensive overview of fire activity and its environmental impact, 
              incorporating data from the Global Wildfire Information System (GWIS). Wildfires are detected through the 
              use of satellite imagery obtained from MODIS (Moderate Resolution Imaging Spectroradiometer) and VIIRS 
              (Visible Infrared Imaging Radiometer Suite). These satellite systems are capable of identifying thermal 
              anomalies and alterations in landscape patterns, which are indicative of burning.
            </p>
            <p>
              The data provider is presently engaged in a global accuracy assessment and acknowledged that they might be 
              underestimating the genuine impact of wildfires, primarily due to constraints imposed by the spatial 
              resolution of the sensors they employ.
            </p>
            <p>
              Learn more: 
                <a
                href="https://ourworldindata.org/wildfires"
                target="_blank"
                rel="noopener noreferrer"
                >
                  https://ourworldindata.org/wildfires
                </a>
            </p>
          </div>

        </div>
      </section>
      <section className="chart-card card article-section">
        <div className="chart-section">

          <div className="article-content">

            <h2>ABOUT US</h2>
            <hr />
            <p>This web application was created for educational purposes only. All data gathered are used solely for 
              demonstration, testing, and academic learning, and remain the property of their respective owners. 
              No copyright infringement is intended.
            </p>

            <hr />

            <p>
              Contributors:
            </p>
            <ul>
              <li><b>Constantino, Jomil</b></li>
              <li><b>Gono, Alfredtom</b></li>
              <li><b>Mirador, Mark Russel</b></li>
              <li><b>Pilapil, Brent</b></li>
            </ul>
            <p>Contact Us:</p>
            <ul>
              <li><b>2023-108121@rtu.edu.ph</b></li>
            </ul>

            <hr />

            <p>
              Project Name: &nbsp;"Case Study Project (Midterm): Big Data Cloud Analytics Application" <br />
              Date submitted: &nbsp;May 10, 2026 <br />
              Institution: &nbsp;Rizal Technological University
            </p>
          </div>

        </div>
      </section>
    </article>
  )
}

/*



What you should know about this data
Wildfires are detected through the use of satellite imagery obtained from MODIS (Moderate Resolution Imaging Spectroradiometer) and VIIRS (Visible Infrared Imaging Radiometer Suite). These satellite systems are capable of identifying thermal anomalies and alterations in landscape patterns, which are indicative of burning.
The data provider is presently engaged in a global accuracy assessment and acknowledged that they might be underestimating the genuine impact of wildfires, primarily due to constraints imposed by the spatial resolution of the sensors they employ.
The data of this indicator is based on the following sources:
Global Wildfire Information System – Seasonal wildfire trends
The dataset provides a weekly comprehensive overview of fire activity and its environmental impact, incorporating data from the Global Wildfire Information System (GWIS) and satellite imagery from both MODIS and VIIRS. It includes metrics such as the area of land burnt, cumulative burnt areas, carbon dioxide emissions from fires, cumulative carbon emissions, the number of fires, and cumulative fire counts.

It draws on two satellite sensors: MODIS (1km resolution, available from the early 2000s) and VIIRS (375m resolution, available from 2012). VIIRS's finer resolution means it picks up smaller fires that MODIS misses. Because the combined record only extends back to 2012, this dataset is best suited for tracking the current fire season and recent trends rather than long-run historical comparisons.

Retrieved on
April 29, 2026
Retrieved from
https://gwis.jrc.ec.europa.eu/apps/gwis.statistics/seasonaltrend
Citation
This is the citation of the original data obtained from the source, prior to any processing or adaptation by Our World in Data.
Global Wildfire Information System

*/